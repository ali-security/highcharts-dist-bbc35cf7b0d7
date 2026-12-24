QUnit.test('Credits href should be run through the allow list', function (
    assert
) {
    const done = assert.async(),
        errors = [],
        unbindError = Highcharts.addEvent(
            Highcharts,
            'displayError',
            function (e) {
                errors.push(e.code);
                // Keep the console clean
                e.preventDefault();
            }
        );

    const chart = Highcharts.chart('container', {
        credits: {
            // eslint-disable-next-line no-script-url
            href: 'javascript:window.creditsXss = true;',
            text: 'Credits'
        },
        series: [{
            data: [1, 2, 3]
        }]
    });

    assert.ok(
        errors.indexOf(33) !== -1,
        'A warning should be reported for a disallowed credits URL'
    );

    chart.credits.element.dispatchEvent(
        new MouseEvent('click', { bubbles: true })
    );

    // Navigation to a javascript: URL runs in a later task, so the result is
    // only visible asynchronously
    setTimeout(function () {
        assert.strictEqual(
            window.creditsXss,
            void 0,
            'Clicking the credits should not run a javascript: URL'
        );

        errors.length = 0;

        chart.credits.update({
            href: 'https://www.example.com'
        });

        assert.strictEqual(
            errors.indexOf(33),
            -1,
            'An allowed credits URL should pass through the filter'
        );

        unbindError();
        delete window.creditsXss;
        done();
    }, 100);
});

QUnit.test('Credits href set through chart.update should be filtered', function (
    assert
) {
    const done = assert.async(),
        errors = [],
        unbindError = Highcharts.addEvent(
            Highcharts,
            'displayError',
            function (e) {
                errors.push(e.code);
                // Keep the console clean
                e.preventDefault();
            }
        );

    const chart = Highcharts.chart('container', {
        credits: {
            text: 'Credits'
        },
        series: [{
            data: [1, 2, 3]
        }]
    });

    chart.update({
        credits: {
            // Mixed case and leading whitespace are still run as a script by
            // the browser, so they must be caught by the allow list too
            // eslint-disable-next-line no-script-url
            href: ' JaVaScRiPt:window.creditsXss = true;'
        }
    });

    assert.ok(
        errors.indexOf(33) !== -1,
        'A warning should be reported for a disallowed credits URL set ' +
        'through chart.update'
    );

    chart.credits.element.dispatchEvent(
        new MouseEvent('click', { bubbles: true })
    );

    setTimeout(function () {
        assert.strictEqual(
            window.creditsXss,
            void 0,
            'Clicking the credits should not run an obfuscated javascript: URL'
        );

        unbindError();
        delete window.creditsXss;
        done();
    }, 100);
});
