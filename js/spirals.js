function createSpirals() {
  for (const spiral of spirals) {
    gsap.killTweensOf(spiral);
  }

  spirals = [];
  attempts = 0;

  const maxAttempts = 300;

  while (attempts < maxAttempts) {
    attempts++;

    const availableRadius = max(
      1,
      min(maxRadius, width / 2 - 1, height / 2 - 1)
    );

    const radius = random(min(minRadius, availableRadius), availableRadius);
    const x = random(radius, width - radius);
    const y = random(radius, height - radius);

    const overlaps = spirals.some((spiral) => {
      const dx = x - spiral.x;
      const dy = y - spiral.y;
      return Math.hypot(dx, dy) < radius + spiral.radius + padding;
    });

    if (overlaps) continue;

    const duration = random(4, 12);

    const spiral = {
      x,
      y,
      radius,
      rotation: random(TWO_PI),
      duration,
      baseX: x,
      baseY: y,
      drawX: x,
      drawY: y,
      followStrength,
      followSmoothness,
      rotationSpeed: TWO_PI / duration,
    };

    spirals.push(spiral);
  }

  for (const spiral of spirals) {
    gsap.to(spiral, {
      rotation: spiral.rotation + TWO_PI,
      duration: spiral.duration,
      repeat: -1,
      ease: "none",
    });
  }
}

function drawSpiral(spiral) {
  const { x, y, radius, rotation } = spiral;

  const turns = 3;
  const maxTheta = turns * TWO_PI;
  const effectiveRadius = radius * spiralSizeMultiplier;
  const b = effectiveRadius / maxTheta;
  const safeRounds = max(0.01, Number(rounds) || 0.04);

  const magicColor = color(`hsl(${Math.round(rgb.hue) % 360}, 100%, 60%)`);
  const spiralColor = rgbEnabled ? magicColor : color(spColor);

  const shadowCol = rgbEnabled
    ? magicColor
    : spShadowColor
    ? color(spShadowColor)
    : spiralColor;

  push();
  translate(x, y);
  rotate(rotation);

  noFill();
  stroke(spiralColor);
  strokeWeight(2);

  drawingContext.shadowColor = shadowCol.toString();
  drawingContext.shadowBlur = 3;

  beginShape();

  for (let t = 0; t <= maxTheta; t += safeRounds) {
    const r = b * t;
    const px = r * cos(t);
    const py = r * sin(t);
    vertex(px, py);
  }

  const endR = b * maxTheta;
  vertex(endR * cos(maxTheta), endR * sin(maxTheta));

  endShape();
  drawingContext.shadowBlur = 0;

  pop();
}