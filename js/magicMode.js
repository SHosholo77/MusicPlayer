

$(button).click(function () {
  rgbEnabled = !rgbEnabled;
  roundsEnable = !roundsEnable;
  if (rgbEnabled) {
    if (colorTween) colorTween.kill()
    colorTween = gsap.to(rgb, {
      hue: 360,
      duration: 4,
      repeat: -1,
      ease: "none",
      mode: (val) => ((val % 360) + 360) % 360,
    });

    button.textContent = "magicMode:on";
  } else {
    if (colorTween) {
      colorTween.kill();
      colorTween = null;
    }
    rgb.hue = 0;
    button.textContent = "magicMode:off";
  }
});
