QUnit.test('Script injection through AST options', assert => {
    const chart = Highcharts.chart('container', {
        chart: {
            styledMode: true
        },

        title: {
            text: '<a xlink:href="javascript:document.body.innerText=' +
                '\'Compromised :/\'">Click me</a>'
        },

        series: [{
            data: [1, 2, 3]
        }]
    });

    const svg = chart.exporting.getSVG();
    assert.strictEqual(
        svg.indexOf('xlink:href="javascript:'),
        -1,
        'Links with javascript: should not be allowed in the exported SVG'
    );
});
