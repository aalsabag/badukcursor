// Online-Go.com Keyboard Navigation for Fire TV Controller
// This script creates a visual cursor that navigates clickable elements using arrow keys

(function() {
    'use strict';
    
    // Configuration
    const CURSOR_COLOR = '#00ff00';
    const CURSOR_WIDTH = '3px';
    const HIGHLIGHT_COLOR = 'rgba(0, 255, 0, 0.3)';
    
    let currentIndex = 0;
    let clickableElements = [];
    let cursorBox = null;
    let highlightOverlay = null;
    
    // Create cursor box element
    function createCursorBox() {
        cursorBox = document.createElement('div');
        cursorBox.id = 'keyboard-nav-cursor';
        cursorBox.style.cssText = `
            position: fixed;
            border: ${CURSOR_WIDTH} solid ${CURSOR_COLOR};
            pointer-events: none;
            z-index: 999999;
            transition: all 0.2s ease;
            box-shadow: 0 0 10px ${CURSOR_COLOR};
        `;
        document.body.appendChild(cursorBox);
        
        // Create highlight overlay
        highlightOverlay = document.createElement('div');
        highlightOverlay.id = 'keyboard-nav-highlight';
        highlightOverlay.style.cssText = `
            position: fixed;
            background-color: ${HIGHLIGHT_COLOR};
            pointer-events: none;
            z-index: 999998;
            transition: all 0.2s ease;
        `;
        document.body.appendChild(highlightOverlay);
    }
    
    // Extract Goban board intersections from SVG
    function extractGobanIntersections() {
        const gobanElements = document.querySelectorAll('.Goban');
        const intersections = [];
        
        gobanElements.forEach(goban => {
            const rect = goban.getBoundingClientRect();
            
            // Find the SVG element inside the shadow root or regular DOM
            let svg = goban.shadowRoot?.querySelector('svg') || goban.querySelector('svg');
            
            if (!svg) return;
            
            // Parse the path element to find grid lines
            const paths = svg.querySelectorAll('path');
            const gridLines = { vertical: [], horizontal: [] };
            
            paths.forEach(path => {
                const d = path.getAttribute('d');
                if (!d) return;
                
                // Split by M command to get individual line segments
                const segments = d.split(/M\s+/).filter(s => s.trim());
                
                segments.forEach(segment => {
                    // Match coordinates: "x1 y1 L x2 y2"
                    const match = segment.match(/(-?\d+\.?\d*)\s+(-?\d+\.?\d*)\s+L\s+(-?\d+\.?\d*)\s+(-?\d+\.?\d*)/);
                    if (match) {
                        const x1 = parseFloat(match[1]);
                        const y1 = parseFloat(match[2]);
                        const x2 = parseFloat(match[3]);
                        const y2 = parseFloat(match[4]);
                        
                        // Vertical line (x1 == x2)
                        if (Math.abs(x1 - x2) < 1 && !gridLines.vertical.includes(x1)) {
                            gridLines.vertical.push(x1);
                        }
                        // Horizontal line (y1 == y2)
                        if (Math.abs(y1 - y2) < 1 && !gridLines.horizontal.includes(y1)) {
                            gridLines.horizontal.push(y1);
                        }
                    }
                });
            });
            
            // Sort grid lines
            gridLines.vertical.sort((a, b) => a - b);
            gridLines.horizontal.sort((a, b) => a - b);
            
            console.log(`Found ${gridLines.vertical.length}x${gridLines.horizontal.length} grid`);
            
            // Create virtual intersection elements
            gridLines.vertical.forEach((x, colIndex) => {
                gridLines.horizontal.forEach((y, rowIndex) => {
                    // Create a virtual element for this intersection
                    const intersection = {
                        x: rect.left + x,
                        y: rect.top + y,
                        col: colIndex,
                        row: rowIndex,
                        goban: goban,
                        isGobanIntersection: true,
                        // Make it behave like a DOM element
                        getBoundingClientRect: function() {
                            const size = 30; // Clickable area size
                            return {
                                left: this.x - size/2,
                                right: this.x + size/2,
                                top: this.y - size/2,
                                bottom: this.y + size/2,
                                width: size,
                                height: size,
                                x: this.x - size/2,
                                y: this.y - size/2
                            };
                        },
                        scrollIntoView: function() {
                            // Virtual elements don't need scrolling, but we provide the method
                            // to avoid errors
                        },
                        focus: function() {
                            // Virtual elements can't be focused, but we provide the method
                            // to avoid errors
                        },
                        click: function() {
                            // Simulate a click on the Goban at this position
                            const clickEvent = new MouseEvent('click', {
                                bubbles: true,
                                cancelable: true,
                                view: window,
                                clientX: this.x,
                                clientY: this.y
                            });
                            this.goban.dispatchEvent(clickEvent);
                        }
                    };
                    
                    intersections.push(intersection);
                });
            });
        });
        
        return intersections;
    }
    
    // Get all clickable elements on the page
    function updateClickableElements() {
        const selectors = [
            'a[href]',
            'button',
            'input[type="button"]',
            'input[type="submit"]',
            '[role="button"]',
            '[onclick]',
            '.clickable',
            '.game-list-item',
            '.challenge',
            '.menu-item',
            '[tabindex]'
        ];
        
        const elements = document.querySelectorAll(selectors.join(', '));
        
        // Filter visible and interactable elements
        clickableElements = Array.from(elements).filter(el => {
            const rect = el.getBoundingClientRect();
            const style = window.getComputedStyle(el);
            return rect.width > 0 && 
                   rect.height > 0 && 
                   style.visibility !== 'hidden' && 
                   style.display !== 'none' &&
                   rect.top < window.innerHeight &&
                   rect.bottom > 0 &&
                   rect.left < window.innerWidth &&
                   rect.right > 0;
        });
        
        // Add Goban intersections
        const gobanIntersections = extractGobanIntersections();
        clickableElements = clickableElements.concat(gobanIntersections);
        
        // Sort elements by position (top to bottom, left to right)
        clickableElements.sort((a, b) => {
            const rectA = a.getBoundingClientRect();
            const rectB = b.getBoundingClientRect();
            
            // Sort by row first (with tolerance for same row)
            const rowDiff = rectA.top - rectB.top;
            if (Math.abs(rowDiff) > 10) {
                return rowDiff;
            }
            
            // Then by column
            return rectA.left - rectB.left;
        });
        
        console.log(`Found ${clickableElements.length} clickable elements (${gobanIntersections.length} Goban intersections)`);
    }
    
    // Position cursor box around current element
    function updateCursorPosition() {
        if (clickableElements.length === 0) {
            cursorBox.style.display = 'none';
            highlightOverlay.style.display = 'none';
            return;
        }
        
        // Ensure index is within bounds
        currentIndex = Math.max(0, Math.min(currentIndex, clickableElements.length - 1));
        
        const element = clickableElements[currentIndex];
        const rect = element.getBoundingClientRect();
        
        // Update cursor box
        cursorBox.style.display = 'block';
        cursorBox.style.left = `${rect.left - 5}px`;
        cursorBox.style.top = `${rect.top - 5}px`;
        cursorBox.style.width = `${rect.width + 10}px`;
        cursorBox.style.height = `${rect.height + 10}px`;
        
        // Update highlight overlay
        highlightOverlay.style.display = 'block';
        highlightOverlay.style.left = `${rect.left}px`;
        highlightOverlay.style.top = `${rect.top}px`;
        highlightOverlay.style.width = `${rect.width}px`;
        highlightOverlay.style.height = `${rect.height}px`;
        
        // Scroll element into view if needed
        element.scrollIntoView({ 
            behavior: 'smooth', 
            block: 'nearest',
            inline: 'nearest'
        });
        
        // Add focus for accessibility
        element.focus({ preventScroll: true });
    }
    
    // Navigate to next element
    function navigateNext() {
        if (clickableElements.length === 0) return;
        currentIndex = (currentIndex + 1) % clickableElements.length;
        updateCursorPosition();
    }
    
    // Navigate to previous element
    function navigatePrevious() {
        if (clickableElements.length === 0) return;
        currentIndex = (currentIndex - 1 + clickableElements.length) % clickableElements.length;
        updateCursorPosition();
    }
    
    // Navigate down (find element below current)
    function navigateDown() {
        if (clickableElements.length === 0) return;
        
        const currentRect = clickableElements[currentIndex].getBoundingClientRect();
        const currentCenterX = currentRect.left + currentRect.width / 2;
        
        // Find closest element below
        let bestIndex = currentIndex;
        let bestDistance = Infinity;
        
        for (let i = 0; i < clickableElements.length; i++) {
            const rect = clickableElements[i].getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            
            // Must be below current element
            if (rect.top > currentRect.bottom) {
                const verticalDist = rect.top - currentRect.bottom;
                const horizontalDist = Math.abs(centerX - currentCenterX);
                const distance = verticalDist + horizontalDist * 0.5; // Prefer vertical alignment
                
                if (distance < bestDistance) {
                    bestDistance = distance;
                    bestIndex = i;
                }
            }
        }
        
        if (bestIndex !== currentIndex) {
            currentIndex = bestIndex;
        } else {
            // Wrap to first element
            currentIndex = 0;
        }
        
        updateCursorPosition();
    }
    
    // Navigate up (find element above current)
    function navigateUp() {
        if (clickableElements.length === 0) return;
        
        const currentRect = clickableElements[currentIndex].getBoundingClientRect();
        const currentCenterX = currentRect.left + currentRect.width / 2;
        
        // Find closest element above
        let bestIndex = currentIndex;
        let bestDistance = Infinity;
        
        for (let i = 0; i < clickableElements.length; i++) {
            const rect = clickableElements[i].getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            
            // Must be above current element
            if (rect.bottom < currentRect.top) {
                const verticalDist = currentRect.top - rect.bottom;
                const horizontalDist = Math.abs(centerX - currentCenterX);
                const distance = verticalDist + horizontalDist * 0.5;
                
                if (distance < bestDistance) {
                    bestDistance = distance;
                    bestIndex = i;
                }
            }
        }
        
        if (bestIndex !== currentIndex) {
            currentIndex = bestIndex;
        } else {
            // Wrap to last element
            currentIndex = clickableElements.length - 1;
        }
        
        updateCursorPosition();
    }
    
    // Navigate left (find element to the left)
    function navigateLeft() {
        if (clickableElements.length === 0) return;
        
        const currentRect = clickableElements[currentIndex].getBoundingClientRect();
        const currentCenterY = currentRect.top + currentRect.height / 2;
        
        // Find closest element to the left
        let bestIndex = currentIndex;
        let bestDistance = Infinity;
        
        for (let i = 0; i < clickableElements.length; i++) {
            const rect = clickableElements[i].getBoundingClientRect();
            const centerY = rect.top + rect.height / 2;
            
            // Must be to the left of current element
            if (rect.right < currentRect.left) {
                const horizontalDist = currentRect.left - rect.right;
                const verticalDist = Math.abs(centerY - currentCenterY);
                const distance = horizontalDist + verticalDist * 0.5;
                
                if (distance < bestDistance) {
                    bestDistance = distance;
                    bestIndex = i;
                }
            }
        }
        
        if (bestIndex !== currentIndex) {
            currentIndex = bestIndex;
        } else {
            navigatePrevious();
        }
        
        updateCursorPosition();
    }
    
    // Navigate right (find element to the right)
    function navigateRight() {
        if (clickableElements.length === 0) return;
        
        const currentRect = clickableElements[currentIndex].getBoundingClientRect();
        const currentCenterY = currentRect.top + currentRect.height / 2;
        
        // Find closest element to the right
        let bestIndex = currentIndex;
        let bestDistance = Infinity;
        
        for (let i = 0; i < clickableElements.length; i++) {
            const rect = clickableElements[i].getBoundingClientRect();
            const centerY = rect.top + rect.height / 2;
            
            // Must be to the right of current element
            if (rect.left > currentRect.right) {
                const horizontalDist = rect.left - currentRect.right;
                const verticalDist = Math.abs(centerY - currentCenterY);
                const distance = horizontalDist + verticalDist * 0.5;
                
                if (distance < bestDistance) {
                    bestDistance = distance;
                    bestIndex = i;
                }
            }
        }
        
        if (bestIndex !== currentIndex) {
            currentIndex = bestIndex;
        } else {
            navigateNext();
        }
        
        updateCursorPosition();
    }
    
    // Click current element
    function clickCurrentElement() {
        if (clickableElements.length === 0) return;
        
        const element = clickableElements[currentIndex];
        console.log('Clicking element:', element);
        
        // Flash the cursor for feedback
        cursorBox.style.borderColor = '#ff0000';
        setTimeout(() => {
            cursorBox.style.borderColor = CURSOR_COLOR;
        }, 200);
        
        // Click the element
        if (element.isGobanIntersection) {
            element.click();
        } else {
            element.click();
        }
    }
    
    // Keyboard event handler
    function handleKeyDown(e) {
        // Only handle if not in an input field
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
            return;
        }
        
        let handled = false;
        
        switch(e.key) {
            case 'ArrowUp':
                handled = true;
                break;
            case 'ArrowDown':
                handled = true;
                break;
            case 'ArrowLeft':
                handled = true;
                break;
            case 'ArrowRight':
                handled = true;
                break;
            case 'Enter':
                handled = true;
                break;
            case 'Escape':
                handled = true;
                break;
            default:
                return; // Don't prevent default for other keys
        }
        
        // Prevent the website from handling these keys FIRST
        if (handled) {
            e.preventDefault();
            e.stopPropagation();
            e.stopImmediatePropagation();
            
            // Now execute our navigation in a try-catch to prevent errors from
            // allowing the event to propagate
            try {
                switch(e.key) {
                    case 'ArrowUp':
                        navigateUp();
                        break;
                    case 'ArrowDown':
                        navigateDown();
                        break;
                    case 'ArrowLeft':
                        navigateLeft();
                        break;
                    case 'ArrowRight':
                        navigateRight();
                        break;
                    case 'Enter':
                        clickCurrentElement();
                        break;
                    case 'Escape':
                        cursorBox.style.display = 'none';
                        highlightOverlay.style.display = 'none';
                        break;
                }
            } catch (error) {
                console.error('Navigation error:', error);
                // Even if there's an error, the event is already prevented
            }
        }
    }
    
    // Initialize
    function init() {
        console.log('Keyboard navigation initialized for online-go.com');
        createCursorBox();
        updateClickableElements();
        updateCursorPosition();
        
        // Listen for keyboard events
        document.addEventListener('keydown', handleKeyDown, true);
        
        // Update elements when DOM changes (for dynamic content)
        const observer = new MutationObserver(() => {
            updateClickableElements();
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
        
        // Refresh elements periodically (for game board updates)
        setInterval(() => {
            updateClickableElements();
        }, 2000);
        
        // Refresh on window resize
        window.addEventListener('resize', () => {
            updateCursorPosition();
        });
    }
    
    // Start when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
    // Expose control functions globally for debugging
    window.keyboardNav = {
        refresh: () => {
            updateClickableElements();
            updateCursorPosition();
        },
        next: navigateNext,
        previous: navigatePrevious,
        click: clickCurrentElement,
        getElementCount: () => clickableElements.length,
        getCurrentElement: () => clickableElements[currentIndex],
        // Debug helper to check what's listening to keyboard events
        checkListeners: () => {
            console.log('Checking for keydown listeners on document...');
            console.log('Note: Modern browsers don\'t expose all event listeners for security.');
            console.log('Try pressing an arrow key and check the console output above.');
            console.log('Look for "Arrow key detected:" messages to see event details.');
        }
    };
    
})();
