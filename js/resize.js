// js/resize.js
function windowResized() {
  canvasWidth = windowWidth;
  canvasHeight = windowHeight;
  resizeCanvas(windowWidth, windowHeight);
  createSpirals();
}