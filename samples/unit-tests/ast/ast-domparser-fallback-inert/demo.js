QUnit.test(
    'AST DOMParser fallback does not run event handlers asynchronously ' +
    '(#22354)',
    assert => {
        const done = assert.async();
        const originalParseFromString = window.DOMParser.prototype
            .parseFromString;

        // Handlers of elements parsed into a live document (for example a
        // detached `div` created by the chart's own document) fire after the
        // parse has returned, when the image fails to load. They must never
        // run, whichever fallback the AST takes.
        window.astXssRetryExecuted = false;
        window.astXssInertExecuted = false;

        // Retry fallback: only the first DOMParser attempt fails
        let callCount = 0;
        window.DOMParser.prototype.parseFromString = function (...args) {
            callCount++;
            if (callCount === 1) {
                throw new Error(
                    'The provided callback is no longer runnable'
                );
            }
            return originalParseFromString.apply(this, args);
        };
        try {
            new Highcharts.AST(
                '<img src="x" onerror="window.astXssRetryExecuted = true">'
            ).addToDOM(document.createElement('div'));
        } finally {
            window.DOMParser.prototype.parseFromString =
                originalParseFromString;
        }

        // Inert document fallback: DOMParser is entirely unusable
        window.DOMParser.prototype.parseFromString = function () {
            throw new Error('DOMParser unavailable');
        };
        try {
            new Highcharts.AST(
                '<img src="x" onerror="window.astXssInertExecuted = true">'
            ).addToDOM(document.createElement('div'));
        } finally {
            window.DOMParser.prototype.parseFromString =
                originalParseFromString;
        }

        setTimeout(() => {
            assert.strictEqual(
                window.astXssRetryExecuted,
                false,
                'Retry fallback - onerror handler should never run.'
            );
            assert.strictEqual(
                window.astXssInertExecuted,
                false,
                'Inert document fallback - onerror handler should never run.'
            );

            delete window.astXssRetryExecuted;
            delete window.astXssInertExecuted;
            done();
        }, 1000);
    }
);
