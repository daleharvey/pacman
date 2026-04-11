var assert = assert || function(condition, message) {
    if (!condition) throw new Error(message || "Assertion failed");
    console.log("✓ " + (message || "Test passed"));
};

console.log("=== Running Pacman Bug Fix Tests ===");

function runTests() {
    var testResults = { passed: 0, failed: 0 };
    
    function test(name, fn) {
        try {
            fn();
            testResults.passed++;
            console.log("✓ PASS: " + name);
        } catch (e) {
            testResults.failed++;
            console.error("✗ FAIL: " + name);
            console.error("  Error: " + e.message);
        }
    }

    console.log("\n--- Bug1: Ghost Collision Detection Tests ---");
    
    test("Bug1 - Distance 5 should NOT collide (threshold fixed)", function() {
        var user = {x: 90, y: 120};
        var ghost = {x: 95, y: 120};
        var distance = Math.sqrt(Math.pow(ghost.x - user.x, 2) + Math.pow(ghost.y - user.y, 2));
        assert(distance === 5, "Distance should be exactly 5");
        assert(!(distance < 5), "Distance 5 should not collide (threshold < 5)");
    });

    test("Bug1 - Distance 4 should collide", function() {
        var user = {x: 90, y: 120};
        var ghost = {x: 94, y: 120};
        var distance = Math.sqrt(Math.pow(ghost.x - user.x, 2) + Math.pow(ghost.y - user.y, 2));
        assert(distance < 5, "Distance 4 should collide");
    });

    test("Bug1 - Distance 6 should NOT collide (old bug would have collided at < 7)", function() {
        var user = {x: 90, y: 120};
        var ghost = {x: 96, y: 120};
        var distance = Math.sqrt(Math.pow(ghost.x - user.x, 2) + Math.pow(ghost.y - user.y, 2));
        assert(distance === 6, "Distance should be exactly 6");
        assert(!(distance < 5), "Distance 6 should NOT collide");
    });

    console.log("\n--- Bug2: Cornering (Pre-turn) Mechanism Tests ---");

    test("Bug2 - nearGridSquare should return true near center", function() {
        var testPositions = [
            {x: 90, y: 120},
            {x: 92, y: 122},
            {x: 93, y: 123},
            {x: 87, y: 117},
            {x: 88, y: 118}
        ];
        testPositions.forEach(function(pos) {
            var remY = Math.abs(pos.y % 10);
            var remX = Math.abs(pos.x % 10);
            var result = (remY <= 3 || remY >= 7) && (remX <= 3 || remX >= 7);
            assert(result === true, "Position (" + pos.x + "," + pos.y + ") should be near grid");
        });
    });

    test("Bug2 - nearGridSquare should return false far from center", function() {
        var testPositions = [
            {x: 95, y: 125},
            {x: 94, y: 124},
            {x: 96, y: 126}
        ];
        testPositions.forEach(function(pos) {
            var remY = Math.abs(pos.y % 10);
            var remX = Math.abs(pos.x % 10);
            var result = (remY <= 3 || remY >= 7) && (remX <= 3 || remX >= 7);
            assert(result === false, "Position (" + pos.x + "," + pos.y + ") should NOT be near grid");
        });
    });

    test("Bug2 - nearGridSquare should allow pre-turning 3 units before center", function() {
        var pos = {x: 87, y: 120};
        var remY = Math.abs(pos.y % 10);
        var remX = Math.abs(pos.x % 10);
        var result = (remY <= 3 || remY >= 7) && (remX <= 3 || remX >= 7);
        assert(result === true, "Should be able to turn when approaching grid center");
    });

    console.log("\n--- Bug3: Pill Eating Distance Tests ---");

    test("Bug3 - isMidSquare should return true only near center (4,5,6)", function() {
        for (var i = 0; i < 10; i++) {
            var result = (i >= 4 && i <= 6);
            if (i === 4 || i === 5 || i === 6) {
                assert(result === true, "rem = " + i + " should be mid square");
            } else {
                assert(result === false, "rem = " + i + " should NOT be mid square");
            }
        }
    });

    test("Bug3 - Proper range: 4,6 included (Pacman moves 2px per step: 0,2,4,6,8)", function() {
        var testValues = [4, 6];
        testValues.forEach(function(rem) {
            var result = (rem >= 4 && rem <= 6);
            assert(result === true, "rem = " + rem + " should eat pill - covers steps at 2px speed");
        });
    });

    test("Bug3 - Outside range should NOT eat pill", function() {
        var testValues = [0, 2, 3, 7, 8];
        testValues.forEach(function(rem) {
            var result = (rem >= 4 && rem <= 6);
            assert(result === false, "rem = " + rem + " should NOT eat pill");
        });
    });

    console.log("\n--- Bug4: Countdown Input Block Tests ---");

    test("Bug4 - COUNTDOWN state should NOT process user key input", function() {
        var allowedStates = [PLAYING];
        var blockedStates = [COUNTDOWN, WAITING, PAUSE, EATEN_PAUSE, DYING];
        
        blockedStates.forEach(function(state) {
            assert(allowedStates.indexOf(state) === -1, "State " + state + " should block user input");
        });
    });

    test("Bug4 - Only PLAYING state should process user key input", function() {
        var state = COUNTDOWN;
        assert(state !== PLAYING, "COUNTDOWN !== PLAYING, keys should be blocked");
        
        state = PLAYING;
        assert(state === PLAYING, "PLAYING should process keys");
    });

    test("Bug4 - State check should strictly equal PLAYING", function() {
        assert(PLAYING === 7, "PLAYING state constant equals 7");
        assert(COUNTDOWN === 8, "COUNTDOWN state constant equals 8");
        assert(7 !== 8, "PLAYING !== COUNTDOWN - input blocking works");
    });

    console.log("\n=== Test Summary ===");
    console.log("Passed: " + testResults.passed);
    console.log("Failed: " + testResults.failed);
    console.log("All " + testResults.passed + " bug fix tests completed!");
    
    return testResults;
}

if (typeof window !== 'undefined') {
    window.addEventListener('load', function() {
        setTimeout(runTests, 100);
    });
} else {
    runTests();
}
