// js/grid.js
function Grid(width, height, shape) {
  const columns = Math.ceil((width + GAP) / STEP);
  const rows = Math.ceil((height + GAP) / STEP);

  const gridWidth = columns * SIZE + (columns - 1) * GAP;
  const gridHeight = rows * SIZE + (rows - 1) * GAP;

  const offsetX = (width - gridWidth) / 2;
  const offsetY = (height - gridHeight) / 2;

  const boxColor = color("rgba(0, 238, 255, 0.1)");

  noStroke();
  fill(boxColor);

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const x = offsetX + col * STEP;
      const y = offsetY + row * STEP;
      shape(x, y, SIZE, SIZE);
    }
  }
}