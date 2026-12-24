QUnit.test(
    'Nested keys should not allow prototype pollution',
    function (assert) {
        var chart = Highcharts.chart('container', {
                series: [
                    {
                        keys: [
                            '__proto__.polluted',
                            'constructor.prototype.alsoPolluted',
                            'y'
                        ],
                        data: [['yes', 'yes', 1]]
                    }
                ]
            }),
            point = chart.series[0].points[0];

        assert.strictEqual(
            {}.polluted,
            undefined,
            'Object.prototype should not be polluted through __proto__'
        );

        assert.strictEqual(
            {}.alsoPolluted,
            undefined,
            'Object.prototype should not be polluted through constructor'
        );

        assert.strictEqual(point.y, 1, 'Remaining keys should still apply');
    }
);

QUnit.test(
    'Nested data module seriesMapping keys should not allow prototype ' +
        'pollution',
    function (assert) {
        var chart = Highcharts.chart('container', {
                data: {
                    csv: 'Name,Value,Evil1,Evil2\nBob,1,yes,yes\n',
                    seriesMapping: [
                        {
                            '__proto__.dataPolluted': 2,
                            'constructor.prototype.dataAlsoPolluted': 3
                        }
                    ]
                },
                series: [
                    {
                        type: 'pie'
                    }
                ]
            }),
            point = chart.series[0].points[0];

        assert.strictEqual(
            {}.dataPolluted,
            undefined,
            'Object.prototype should not be polluted through __proto__'
        );

        assert.strictEqual(
            {}.dataAlsoPolluted,
            undefined,
            'Object.prototype should not be polluted through constructor'
        );

        assert.strictEqual(point.name, 'Bob', 'Point name should still apply');
        assert.strictEqual(point.y, 1, 'Point value should still apply');
    }
);

QUnit.test(
    'Point.setNestedProperty should reject prototype pollution paths',
    function (assert) {
        var setNestedProperty = Highcharts.Point.prototype.setNestedProperty,
            object = {},
            ret;

        ret = setNestedProperty(object, 'yes', '__proto__.directPolluted');

        assert.strictEqual(
            ret,
            object,
            'The input object should be returned'
        );
        assert.strictEqual(
            {}.directPolluted,
            undefined,
            'Object.prototype should not be polluted through __proto__'
        );

        setNestedProperty(object, 'yes', 'a.__proto__.directPolluted');
        assert.strictEqual(
            {}.directPolluted,
            undefined,
            'Object.prototype should not be polluted through a nested ' +
                '__proto__ segment'
        );

        setNestedProperty(
            object,
            'yes',
            'constructor.prototype.directAlsoPolluted'
        );
        assert.strictEqual(
            {}.directAlsoPolluted,
            undefined,
            'Object.prototype should not be polluted through constructor'
        );

        assert.deepEqual(
            object,
            {},
            'Rejected paths should leave the object unchanged'
        );

        setNestedProperty(object, 'yes', 'test.test2');
        assert.strictEqual(
            object.test.test2,
            'yes',
            'Safe nested paths should still be set'
        );
    }
);
