"""Generate pot/plant sprite CANDIDATES with a local Stable Diffusion model.

Developer tool only: the game never depends on it. It does not touch assets/.
Run with the separate GPU environment, not the default Python:

  C:/Users/Hi/kvtm-imagegen/venv/Scripts/python.exe tools/generate_ai_art.py \
    --key pot_example --kind pot --prompt "blue seashell planter" --seeds 1,2,3

--init <png/webp> starts from an existing game sprite (style reference).
Each candidate gets a .json with model revisions, prompt, seed and SHA-256.
"""
import argparse
import hashlib
import json
import os
import sys
from pathlib import Path

HOME = Path("C:/Users/Hi/kvtm-imagegen")
os.environ.setdefault("HF_HOME", str(HOME / "hf"))
os.environ.setdefault("U2NET_HOME", str(HOME / "u2net"))

MODEL = ("Lykon/dreamshaper-8", "a7e52b98680b1ba8ff7bce97c7f9f2e2e5337917", "creativeml-openrail-m")
LCM = ("latent-consistency/lcm-lora-sdv1-5", "cf2fced511dbe7e26c8d1d397e728fbab875db4b", "openrail++")
CANVAS = {"pot": (320, 320), "plant": (264, 304)}
STYLE = {
    "pot": "single empty ornate planter, open top with bare brown soil, front view, game item sprite, glossy cartoon, thick clean outline, "
           "vivid colors, centered, whole object visible, plain white background",
    "plant": "single cute plant, front view, stem at the bottom, no pot, game item sprite, glossy cartoon, "
             "thick clean outline, vivid colors, centered, whole object visible, plain white background",
}
NEGATIVE = "photo, realistic, text, watermark, logo, frame, multiple objects, cropped, blurry, shadow, scenery, person"
NEGATIVE_KIND = {"pot": ", plant, flower, leaves", "plant": ", pot, vase, planter"}


def fit(image, size, margin=6):
    """Trim transparent borders, then scale onto the canvas standing on its bottom edge."""
    from PIL import Image
    box = image.getchannel("A").point(lambda a: 255 if a > 16 else 0).getbbox()
    if not box:
        return None
    image = image.crop(box)
    width, height = size
    scale = min((width - 2 * margin) / image.width, (height - 2 * margin) / image.height)
    image = image.resize((max(1, round(image.width * scale)), max(1, round(image.height * scale))), Image.LANCZOS)
    canvas = Image.new("RGBA", size)
    canvas.paste(image, ((width - image.width) // 2, height - margin - image.height))
    return canvas


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--key", required=True)
    p.add_argument("--kind", choices=CANVAS, required=True)
    p.add_argument("--prompt", required=True)
    p.add_argument("--seeds", default="1,2,3,4")
    p.add_argument("--steps", type=int, default=8)
    p.add_argument("--guidance", type=float, default=1.8)
    p.add_argument("--init", type=Path)
    p.add_argument("--strength", type=float, default=0.65)
    p.add_argument("--out", type=Path, default=HOME / "out")
    a = p.parse_args()
    if not a.key.replace("_", "").isalnum():
        p.error("--key may contain only letters, digits and _")
    out = (a.out / a.key).resolve()
    if (Path(__file__).resolve().parents[1] / "assets") in out.parents:
        p.error("candidates must not be written into assets/")

    import torch
    from diffusers import LCMScheduler, StableDiffusionImg2ImgPipeline, StableDiffusionPipeline
    from PIL import Image
    from rembg import new_session, remove
    if not torch.cuda.is_available():
        sys.exit("CUDA is not available; use the kvtm-imagegen environment.")

    cls = StableDiffusionImg2ImgPipeline if a.init else StableDiffusionPipeline
    pipe = cls.from_pretrained(MODEL[0], revision=MODEL[1], variant="fp16", torch_dtype=torch.float16,
                               use_safetensors=True, safety_checker=None, requires_safety_checker=False)
    pipe.scheduler = LCMScheduler.from_config(pipe.scheduler.config)
    pipe.load_lora_weights(LCM[0], revision=LCM[1], weight_name="pytorch_lora_weights.safetensors")
    pipe.fuse_lora()
    pipe.to("cuda")
    pipe.enable_vae_slicing()
    cutter = new_session("isnet-general-use", providers=["CPUExecutionProvider"])

    prompt = f"{a.prompt}, {STYLE[a.kind]}"
    negative = NEGATIVE + NEGATIVE_KIND[a.kind]
    extra = {"width": 512, "height": 512}
    if a.init:
        source = Image.open(a.init).convert("RGBA")
        source.thumbnail((448, 448))
        base = Image.new("RGBA", (512, 512), "white")
        base.alpha_composite(source, ((512 - source.width) // 2, (512 - source.height) // 2))
        extra = {"image": base.convert("RGB"), "strength": a.strength}
    out.mkdir(parents=True, exist_ok=True)
    for seed in (int(s) for s in a.seeds.split(",")):
        raw = pipe(prompt, negative_prompt=negative, num_inference_steps=a.steps, guidance_scale=a.guidance,
                   generator=torch.Generator("cuda").manual_seed(seed), **extra).images[0]
        sprite = fit(remove(raw, session=cutter), CANVAS[a.kind])
        if sprite is None:
            print(f"seed {seed}: empty after background removal, skipped")
            continue
        path = out / f"{a.key}_{seed}.png"
        sprite.save(path)
        meta = {"key": a.key, "file": path.name, "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
                "model": MODEL, "lora": LCM, "background_removal": "rembg isnet-general-use", "prompt": prompt,
                "negative": negative, "seed": seed, "steps": a.steps, "guidance": a.guidance,
                "init": a.init.as_posix() if a.init else None, "strength": a.strength if a.init else None,
                "label": "remake-design, AI-generated"}
        path.with_suffix(".json").write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")
        print(path)


if __name__ == "__main__":
    main()
