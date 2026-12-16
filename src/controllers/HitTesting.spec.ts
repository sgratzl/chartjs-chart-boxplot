import { CategoryScale, Interaction, LinearScale, registry } from 'chart.js';
import { beforeAll, describe, expect, test } from 'vitest';
import createChart from '../__tests__/createChart';
import { BoxAndWiskers, Violin } from '../elements';
import { BoxPlotController } from './BoxPlotController';
import { ViolinController } from './ViolinController';

describe.each(['boxplot', 'violin'] as const)('%s hit testing', (type) => {
  beforeAll(() => {
    registry.addControllers(BoxPlotController, ViolinController);
    registry.addElements(BoxAndWiskers, Violin);
    registry.addScales(CategoryScale, LinearScale);
  });

  test.each([
    { indexAxis: 'x', reverse: false },
    { indexAxis: 'x', reverse: true },
    { indexAxis: 'y', reverse: false },
    { indexAxis: 'y', reverse: true },
  ] as const)('hits the chart with indexAxis=$indexAxis and reverse=$reverse', ({ indexAxis, reverse }) => {
    const valueAxis = indexAxis === 'x' ? 'y' : 'x';
    const { chart } = createChart({
      type,
      data: { labels: ['A'], datasets: [{ data: [[1, 3, 5, 7, 9]], hitPadding: 4 }] },
      options: { animation: false, indexAxis, scales: { [valueAxis]: { min: 0, max: 10, reverse } } },
    });
    try {
      const element = chart.getDatasetMeta(0).data[0];
      const center = { x: element.x, y: element.y };
      const scale = chart.scales[valueAxis];
      const edge = scale.getPixelForValue(9);
      const direction = Math.sign(edge - center[valueAxis]);
      const intersectAt = (value: number) =>
        Interaction.modes.nearest(
          chart,
          { type: 'mousemove', native: null, ...center, [valueAxis]: value },
          { axis: 'xy', intersect: true },
          false
        );

      expect(intersectAt(center[valueAxis])).toEqual([{ element, datasetIndex: 0, index: 0 }]);
      expect(intersectAt(edge + direction * 2)).toHaveLength(1);
      expect(intersectAt(edge + direction * 6)).toHaveLength(0);
    } finally {
      chart.destroy();
    }
  });
});
