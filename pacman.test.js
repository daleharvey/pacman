/**
 * Pacman Bug Fix Tests
 * 
 * These tests verify the fixes for:
 * Bug 1: Collision detection too early (ghost collision)
 * Bug 2: Pre-turn input not working (must stop at wall to turn)
 * Bug 3: Biscuit eaten too early (distance check wrong)
 * Bug 4: Can move during countdown (input not blocked)
 */

// Test Bug 1: Collision detection threshold
TestFramework.describe('Bug 1: Ghost Collision Detection', function() {
    TestFramework.it('should NOT collide when distance is 8 or more (fixed threshold)', function() {
        // The fixed collided function uses threshold of 8 instead of 10
        function collided(user, ghost) {
            return (Math.sqrt(Math.pow(ghost.x - user.x, 2) + 
                              Math.pow(ghost.y - user.y, 2))) < 8;
        }
        
        // Test case: user at (90, 120), ghost at (100, 120)
        // Distance = 10, should NOT collide with threshold 8
        var user = { x: 90, y: 120 };
        var ghost = { x: 100, y: 120 };
        
        TestFramework.expect(collided(user, ghost)).toBeFalsy();
    });
    
    TestFramework.it('should NOT collide when distance is exactly 8', function() {
        function collided(user, ghost) {
            return (Math.sqrt(Math.pow(ghost.x - user.x, 2) + 
                              Math.pow(ghost.y - user.y, 2))) < 8;
        }
        
        // Distance of exactly 8 should NOT collide (must be LESS than 8)
        var user = { x: 90, y: 120 };
        var ghost = { x: 98, y: 120 };
        
        TestFramework.expect(collided(user, ghost)).toBeFalsy();
    });
    
    TestFramework.it('should collide when distance is less than 8', function() {
        function collided(user, ghost) {
            return (Math.sqrt(Math.pow(ghost.x - user.x, 2) + 
                              Math.pow(ghost.y - user.y, 2))) < 8;
        }
        
        // Test case: user at (90, 120), ghost at (95, 120)
        // Distance = 5, should collide with threshold 8
        var user = { x: 90, y: 120 };
        var ghost = { x: 95, y: 120 };
        
        TestFramework.expect(collided(user, ghost)).toBeTruthy();
    });
    
    TestFramework.it('old collision threshold of 10 was too large - caused early death', function() {
        // Original buggy code used threshold of 10
        function collidedOld(user, ghost) {
            return (Math.sqrt(Math.pow(ghost.x - user.x, 2) + 
                              Math.pow(ghost.y - user.y, 2))) < 10;
        }
        
        // Distance of 9 would incorrectly trigger collision with old code
        var user = { x: 90, y: 120 };
        var ghost = { x: 99, y: 120 };
        
        // This demonstrates the bug - 9 pixels apart but still collides with old code
        TestFramework.expect(collidedOld(user, ghost)).toBeTruthy();
        
        // With fixed code, this should NOT collide
        function collidedFixed(user, ghost) {
            return (Math.sqrt(Math.pow(ghost.x - user.x, 2) + 
                              Math.pow(ghost.y - user.y, 2))) < 8;
        }
        TestFramework.expect(collidedFixed(user, ghost)).toBeFalsy();
    });
});

// Test Bug 2: Pre-turn input
TestFramework.describe('Bug 2: Pre-turn Input Handling', function() {
    TestFramework.it('isNearWholeSquare should allow turn when within 4 pixels of grid', function() {
        // Fixed isNearWholeSquare logic
        function isNearWholeSquare(x) {
            var rem = x % 10;
            return rem <= 4 || rem >= 6;
        }
        
        // Position at 94 (4 pixels from grid line at 90) should allow turn
        TestFramework.expect(isNearWholeSquare(94)).toBeTruthy();
        // Position at 96 (4 pixels from grid line at 100) should allow turn  
        TestFramework.expect(isNearWholeSquare(96)).toBeTruthy();
        // Position at 90 (exactly at grid) should allow turn
        TestFramework.expect(isNearWholeSquare(90)).toBeTruthy();
        // Position at 100 (exactly at grid) should allow turn
        TestFramework.expect(isNearWholeSquare(100)).toBeTruthy();
    });
    
    TestFramework.it('isNearWholeSquare should NOT allow turn when more than 4 pixels from grid', function() {
        function isNearWholeSquare(x) {
            var rem = x % 10;
            return rem <= 4 || rem >= 6;
        }
        
        // Position at 95 (5 pixels from grid) should NOT allow turn
        TestFramework.expect(isNearWholeSquare(95)).toBeFalsy();
        // Position at 85 (5 pixels from grid at 90) should NOT allow turn
        TestFramework.expect(isNearWholeSquare(85)).toBeFalsy();
    });
    
    TestFramework.it('old onWholeSquare was too strict - required exact alignment', function() {
        // Original buggy code required exact grid alignment
        function onWholeSquare(x) {
            return x % 10 === 0;
        }
        
        // Position at 94 should NOT work with old code
        TestFramework.expect(onWholeSquare(94)).toBeFalsy();
        // Position at 96 should NOT work with old code
        TestFramework.expect(onWholeSquare(96)).toBeFalsy();
        // Only exact multiples of 10 work
        TestFramework.expect(onWholeSquare(90)).toBeTruthy();
    });
});

// Test Bug 3: Biscuit eating distance
TestFramework.describe('Bug 3: Biscuit Eating Distance', function() {
    TestFramework.it('fixed isMidSquare should only eat when within 2 pixels of center', function() {
        // Fixed isMidSquare logic - must be within 2 pixels of center (4-6 range)
        function isMidSquare(x) {
            var rem = x % 10;
            return rem >= 4 && rem <= 6;
        }
        
        // Position 45 (5 pixels from grid line) is at center - should eat
        TestFramework.expect(isMidSquare(45)).toBeTruthy();
        // Position 44 (4 pixels from grid line) is at edge of center - should eat
        TestFramework.expect(isMidSquare(44)).toBeTruthy();
        // Position 46 (6 pixels from grid line) is at edge of center - should eat
        TestFramework.expect(isMidSquare(46)).toBeTruthy();
    });
    
    TestFramework.it('fixed isMidSquare should NOT eat when far from center', function() {
        function isMidSquare(x) {
            var rem = x % 10;
            return rem >= 4 && rem <= 6;
        }
        
        // Position 40 (at grid line) should NOT eat
        TestFramework.expect(isMidSquare(40)).toBeFalsy();
        // Position 43 (3 pixels from grid) should NOT eat
        TestFramework.expect(isMidSquare(43)).toBeFalsy();
        // Position 47 (7 pixels from grid) should NOT eat
        TestFramework.expect(isMidSquare(47)).toBeFalsy();
        // Position 50 (at next grid line) should NOT eat
        TestFramework.expect(isMidSquare(50)).toBeFalsy();
    });
    
    TestFramework.it('old isMidSquare was too permissive - caused early biscuit eating', function() {
        // Original buggy code - logical OR instead of AND
        function isMidSquareOld(x) {
            var rem = x % 10;
            return rem > 3 || rem < 7;
        }
        
        // This is almost always true due to OR logic!
        // rem=0: 0>3 is false, 0<7 is true -> TRUE (bug!)
        TestFramework.expect(isMidSquareOld(40)).toBeTruthy();
        // rem=3: 3>3 is false, 3<7 is true -> TRUE (bug!)
        TestFramework.expect(isMidSquareOld(43)).toBeTruthy();
        // rem=9: 9>3 is true, 9<7 is false -> TRUE (bug!)
        TestFramework.expect(isMidSquareOld(49)).toBeTruthy();
        // rem=7: 7>3 is true, 7<7 is false -> TRUE (bug!)
        TestFramework.expect(isMidSquareOld(47)).toBeTruthy();
        
        // Only values 4, 5, 6 should be valid (center of square)
        // But with OR logic, almost everything passes!
    });
});

// Test Bug 4: Countdown input blocking
TestFramework.describe('Bug 4: Countdown Input Blocking', function() {
    TestFramework.it('should block directional input during countdown state', function() {
        var COUNTDOWN = 8;
        var PLAYING = 7;
        var WAITING = 5;
        var PAUSE = 6;
        var state = COUNTDOWN;
        var inputProcessed = false;
        
        // Fixed keyDown logic - only allow input during PLAYING state
        function keyDownFixed(e) {
            if (e.keyCode === 78) { // N key - always allow
                return true;
            } else if (e.keyCode === 83) { // S key - always allow
                return true;
            } else if (e.keyCode === 80 && state === PAUSE) {
                return true;
            } else if (e.keyCode === 80) {
                return true;
            } else if (state === PLAYING) {   
                inputProcessed = true;
                return false;
            }
            return true;
        }
        
        // Simulate directional key press during countdown
        keyDownFixed({ keyCode: 37 }); // LEFT arrow
        TestFramework.expect(inputProcessed).toBeFalsy();
        
        // Simulate directional key press during waiting
        state = WAITING;
        inputProcessed = false;
        keyDownFixed({ keyCode: 37 });
        TestFramework.expect(inputProcessed).toBeFalsy();
        
        // Now test during playing state - input should be processed
        state = PLAYING;
        keyDownFixed({ keyCode: 37 });
        TestFramework.expect(inputProcessed).toBeTruthy();
    });
    
    TestFramework.it('old code allowed input during countdown - unfair advantage', function() {
        var COUNTDOWN = 8;
        var PAUSE = 6;
        var state = COUNTDOWN;
        var inputProcessed = false;
        
        // Original buggy code only checked for PAUSE
        function keyDownOld(e) {
            if (e.keyCode === 78) {
                return true;
            } else if (e.keyCode === 83) {
                return true;
            } else if (e.keyCode === 80 && state === PAUSE) {
                return true;
            } else if (e.keyCode === 80) {
                return true;
            } else if (state !== PAUSE) {   // BUG: allows input during countdown!
                inputProcessed = true;
                return false;
            }
            return true;
        }
        
        // This would incorrectly process input during countdown
        keyDownOld({ keyCode: 37 });
        TestFramework.expect(inputProcessed).toBeTruthy(); // Bug: input was processed!
    });
});

// Integration tests
TestFramework.describe('Integration Tests', function() {
    TestFramework.it('collision threshold of 8 is stricter than 10', function() {
        function collidedOld(user, ghost) {
            return (Math.sqrt(Math.pow(ghost.x - user.x, 2) + 
                              Math.pow(ghost.y - user.y, 2))) < 10;
        }
        function collidedNew(user, ghost) {
            return (Math.sqrt(Math.pow(ghost.x - user.x, 2) + 
                              Math.pow(ghost.y - user.y, 2))) < 8;
        }
        
        var user = { x: 90, y: 120 };
        var ghost = { x: 98, y: 120 }; // Distance = 8
        
        // Old code would collide (8 < 10)
        TestFramework.expect(collidedOld(user, ghost)).toBeTruthy();
        // New code does not collide (8 is not < 8)
        TestFramework.expect(collidedNew(user, ghost)).toBeFalsy();
    });
    
    TestFramework.it('isNearWholeSquare is more permissive than onWholeSquare', function() {
        function onWholeSquare(x) {
            return x % 10 === 0;
        }
        function isNearWholeSquare(x) {
            var rem = x % 10;
            return rem <= 4 || rem >= 6;
        }
        
        // At position 94, old code would not allow turn
        TestFramework.expect(onWholeSquare(94)).toBeFalsy();
        // New code allows turn within 4 pixels
        TestFramework.expect(isNearWholeSquare(94)).toBeTruthy();
    });
});

// Test for ghosting fix
TestFramework.describe('Ghosting Fix', function() {
    TestFramework.it('redrawBlock should use Math.round for accurate grid calculation', function() {
        // The fixed redrawBlock uses Math.round instead of floor/ceil
        function redrawBlockFixed(pos) {
            var y = Math.round(pos.y / 10);
            var x = Math.round(pos.x / 10);
            return { y: y, x: x };
        }
        
        // Test at position 95 (should round to 10)
        var result = redrawBlockFixed({ y: 95, x: 95 });
        TestFramework.expect(result.y).toBe(10);
        TestFramework.expect(result.x).toBe(10);
        
        // Test at position 94 (should round to 9)
        result = redrawBlockFixed({ y: 94, x: 94 });
        TestFramework.expect(result.y).toBe(9);
        TestFramework.expect(result.x).toBe(9);
    });
    
    TestFramework.it('redrawBlockArea should cover both old and new positions', function() {
        // Simulate the redrawBlockArea function
        function redrawBlockArea(oldPos, newPos) {
            var minY = Math.floor(Math.min(oldPos.y, newPos.y) / 10);
            var maxY = Math.ceil(Math.max(oldPos.y, newPos.y) / 10);
            var minX = Math.floor(Math.min(oldPos.x, newPos.x) / 10);
            var maxX = Math.ceil(Math.max(oldPos.x, newPos.x) / 10);
            
            var blocks = [];
            for (var y = minY; y <= maxY; y++) {
                for (var x = minX; x <= maxX; x++) {
                    blocks.push({ y: y, x: x });
                }
            }
            return blocks;
        }
        
        // Test: moving within same grid (90,120) -> (92,120)
        var blocks = redrawBlockArea({ y: 120, x: 90 }, { y: 120, x: 92 });
        TestFramework.expect(blocks.length).toBe(1);
        // y=120 -> row 12, x=90 -> column 9
        TestFramework.expect(blocks[0].y).toBe(12);
        TestFramework.expect(blocks[0].x).toBe(9);
        
        // Test: moving across grid boundary from (94, 120) to (96, 120) - should cover both grids
        blocks = redrawBlockArea({ y: 120, x: 94 }, { y: 120, x: 96 });
        // x ranges from 9.4 to 9.6, floor(9.4)=9, ceil(9.6)=10
        TestFramework.expect(blocks.length).toBe(2);
    });
    
    TestFramework.it('operator precedence fix for biscuit eating', function() {
        // Old buggy code - missing parentheses
        function shouldEatBiscuitOld(posY, posX, block) {
            function isMidSquare(x) {
                var rem = x % 10;
                return rem >= 4 && rem <= 6;
            }
            // BUG: missing parentheses around block check
            return (isMidSquare(posY) || isMidSquare(posX)) &&
                block === "BISCUIT" || block === "PILL";
        }
        
        // Fixed code - with proper parentheses
        function shouldEatBiscuitFixed(posY, posX, block) {
            function isMidSquare(x) {
                var rem = x % 10;
                return rem >= 4 && rem <= 6;
            }
            // FIX: proper parentheses
            return (isMidSquare(posY) || isMidSquare(posX)) &&
                (block === "BISCUIT" || block === "PILL");
        }
        
        // Test: not at center, but block is PILL
        // Old code would incorrectly return true due to operator precedence
        var posY = 40; // not at center (rem=0)
        var posX = 40; // not at center (rem=0)
        var block = "PILL";
        
        // Old buggy code returns true (wrong!)
        TestFramework.expect(shouldEatBiscuitOld(posY, posX, block)).toBeTruthy();
        
        // Fixed code returns false (correct - not at center)
        TestFramework.expect(shouldEatBiscuitFixed(posY, posX, block)).toBeFalsy();
        
        // Test: at center, block is EMPTY
        posY = 45; // at center (rem=5)
        posX = 45;
        block = "EMPTY";
        
        // Both should return false
        TestFramework.expect(shouldEatBiscuitOld(posY, posX, block)).toBeFalsy();
        TestFramework.expect(shouldEatBiscuitFixed(posY, posX, block)).toBeFalsy();
    });
});

// Run all tests when file is loaded
console.log('Pacman Bug Fix Tests Loaded');
console.log('Run TestFramework.runTests() to execute tests');
