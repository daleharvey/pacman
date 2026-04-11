/**
 * Simple Test Framework for Pacman
 */
var TestFramework = (function() {
    var tests = [];
    var results = {
        passed: 0,
        failed: 0,
        errors: []
    };

    function describe(name, fn) {
        tests.push({ name: name, fn: fn });
    }

    function it(name, fn) {
        tests.push({ name: name, fn: fn, isTest: true });
    }

    function expect(actual) {
        return {
            toBe: function(expected) {
                if (actual !== expected) {
                    throw new Error('Expected ' + expected + ' but got ' + actual);
                }
            },
            toEqual: function(expected) {
                if (JSON.stringify(actual) !== JSON.stringify(expected)) {
                    throw new Error('Expected ' + JSON.stringify(expected) + ' but got ' + JSON.stringify(actual));
                }
            },
            toBeTruthy: function() {
                if (!actual) {
                    throw new Error('Expected truthy but got ' + actual);
                }
            },
            toBeFalsy: function() {
                if (actual) {
                    throw new Error('Expected falsy but got ' + actual);
                }
            },
            toBeGreaterThan: function(expected) {
                if (!(actual > expected)) {
                    throw new Error('Expected ' + actual + ' to be greater than ' + expected);
                }
            },
            toBeLessThan: function(expected) {
                if (!(actual < expected)) {
                    throw new Error('Expected ' + actual + ' to be less than ' + expected);
                }
            }
        };
    }

    function runTests() {
        results = { passed: 0, failed: 0, errors: [] };
        
        console.log('Running tests...\n');
        
        for (var i = 0; i < tests.length; i++) {
            var test = tests[i];
            try {
                test.fn();
                results.passed++;
                console.log('✓ ' + test.name);
            } catch (e) {
                results.failed++;
                results.errors.push({ test: test.name, error: e.message });
                console.log('✗ ' + test.name);
                console.log('  Error: ' + e.message);
            }
        }
        
        console.log('\n-------------------');
        console.log('Total: ' + (results.passed + results.failed));
        console.log('Passed: ' + results.passed);
        console.log('Failed: ' + results.failed);
        
        return results;
    }

    return {
        describe: describe,
        it: it,
        expect: expect,
        runTests: runTests,
        getResults: function() { return results; }
    };
})();

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TestFramework;
}
