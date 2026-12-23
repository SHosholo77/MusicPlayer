
allInputs.forEach((input) => {
    $(input).on("input", (e) => {
        const target = e.target;
        const name = target.dataset.name;

        if (target.type === "color") {
            if (name === "spColor") {
                spColor = target.value;
            } else if (name === "spShadowColor") {
                spShadowColor = target.value;
            }
        } else if (target.type === "range") {
            const val = parseFloat(target.value);
            if (name === "rounds") {
                customRounds = map(val, 0.04, 15, 0.02, 0.8);
                rounds = customRounds;
                targetRounds = customRounds;
            } else if (name === "size") {
                spiralSizeMultiplier = val / 90;
            }
        }
    });
});