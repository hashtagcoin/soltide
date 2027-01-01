import os
import math
from PIL import Image, ImageDraw, ImageFilter, ImageFont

DESIGN_DIR = r"d:\Antigravity\Addicts\appleappstore\design"
OUT_69 = r"d:\Antigravity\Addicts\appleappstore\appstore\screenshots\6.9-inch"
OUT_67 = r"d:\Antigravity\Addicts\appleappstore\appstore\screenshots\6.7-inch"
UPLOAD_STAGE = r"C:\Users\bashi\.gemini\antigravity\brain\509be26a-0c79-41dd-b76f-dc792e5d13ba\browser_sandbox\uploads"

os.makedirs(OUT_69, exist_ok=True)
os.makedirs(OUT_67, exist_ok=True)
os.makedirs(UPLOAD_STAGE, exist_ok=True)

FONTS_DIR = r"d:\Antigravity\Addicts\appleappstore\appstore\fonts"

def load_font(candidates, size):
    for name in candidates:
        local_path = os.path.join(FONTS_DIR, name)
        if os.path.exists(local_path) and os.path.getsize(local_path) > 10000:
            return ImageFont.truetype(local_path, size)
        win_path = os.path.join(r"C:\Windows\Fonts", name)
        if os.path.exists(win_path):
            return ImageFont.truetype(win_path, size)
    return ImageFont.load_default()

FONT_BOLD = ["SF-Pro-Display-Bold.otf", "segoeuib.ttf", "arialbd.ttf"]
FONT_SEMI = ["SF-Pro-Display-Semibold.otf", "seguisb.ttf", "segoeuib.ttf"]
FONT_REG = ["SF-Pro-Display-Regular.otf", "segoeui.ttf", "arial.ttf"]

SLIDES = [
    {
        "filename": "01-solar-dial.png",
        "screen": "screen-02-today-dial.png",
        "eyebrow": "LIVE 24-HOUR SOLAR DIAL",
        "line1": "Master Your",
        "line2": "Biological Clock",
        "sub": "See your peak focus, sleep debt & melatonin window live.",
        "accent": (245, 184, 65),
        "secondary": (94, 107, 255),
    },
    {
        "filename": "02-caffeine-lab.png",
        "screen": "screen-03-energy-lab.png",
        "eyebrow": "5.5H CAFFEINE HALF-LIFE LAB",
        "line1": "Stop Coffee From",
        "line2": "Ruining Deep Sleep",
        "sub": "Track adenosine decay and your exact bedtime residual mg.",
        "accent": (255, 122, 69),
        "secondary": (245, 184, 65),
    },
    {
        "filename": "03-rituals-studio.png",
        "screen": "screen-04-rituals-studio.png",
        "eyebrow": "BREATHWORK & 432HZ AUDIO",
        "line1": "Wind Down Deeper",
        "line2": "Every Single Night",
        "sub": "Physiological Sigh, 4-7-8 descent & binaural soundscapes.",
        "accent": (118, 130, 255),
        "secondary": (245, 184, 65),
    },
    {
        "filename": "04-sleep-insights.png",
        "screen": "screen-05-insights-sleep.png",
        "eyebrow": "SLEEP DEBT & CIRCADIAN DRIFT",
        "line1": "Erase Social Jetlag",
        "line2": "& Wake Electric",
        "sub": "Lock in bedtime consistency with Apple Health sync.",
        "accent": (56, 217, 169),
        "secondary": (94, 107, 255),
    },
    {
        "filename": "05-chronotype-setup.png",
        "screen": "screen-01-onboarding.png",
        "eyebrow": "PERSONALIZED CHRONOTYPE",
        "line1": "Built Around Your",
        "line2": "Natural Rhythm",
        "sub": "Early Lark, Solar Balanced, or Night Owl — zero wearable needed.",
        "accent": (245, 184, 65),
        "secondary": (255, 122, 69),
    },
    {
        "filename": "06-transparent-trial.png",
        "screen": "screen-06-paywall-pro.png",
        "eyebrow": "TRANSPARENT 7-DAY TRIAL",
        "line1": "Try Soltide Pro",
        "line2": "Free For 7 Days",
        "sub": "Friendly Day-5 reminder · Cancel anytime in Apple Settings.",
        "accent": (245, 184, 65),
        "secondary": (94, 107, 255),
    },
]

def draw_radial_glow(canvas, cx, cy, radius, rgb, peak_alpha):
    glow = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(glow)
    steps = 32
    for i in range(steps, 0, -1):
        frac = i / steps
        r = int(radius * frac)
        alpha = int(peak_alpha * ((1.0 - frac) ** 1.9))
        if alpha > 0:
            d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(rgb[0], rgb[1], rgb[2], alpha))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=42))
    return Image.alpha_composite(canvas, glow)

def rounded_mask(size, radius):
    mask = Image.new("L", size, 0)
    d = ImageDraw.Draw(mask)
    d.rounded_rectangle((0, 0, size[0], size[1]), radius=radius, fill=255)
    return mask

def build_slide(spec, W=1320, H=2868):
    canvas = Image.new("RGBA", (W, H), (7, 9, 15, 255))
    canvas = draw_radial_glow(canvas, int(W * 0.5), int(H * 0.08), int(W * 0.85), spec["accent"], 96)
    canvas = draw_radial_glow(canvas, int(W * 0.85), int(H * 0.55), int(W * 0.72), spec["secondary"], 68)
    canvas = draw_radial_glow(canvas, int(W * 0.15), int(H * 0.88), int(W * 0.65), spec["accent"], 52)

    draw = ImageDraw.Draw(canvas)

    # Top eyebrow pill
    f_eyebrow = load_font(FONT_SEMI, 31)
    eyebrow_text = spec["eyebrow"]
    eb_box = draw.textbbox((0, 0), eyebrow_text, font=f_eyebrow)
    eb_w = eb_box[2] - eb_box[0]
    eb_h = eb_box[3] - eb_box[1]
    pill_w = eb_w + 88
    pill_h = eb_h + 36
    pill_x = (W - pill_w) // 2
    pill_y = 148
    acc = spec["accent"]
    pill_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    pd = ImageDraw.Draw(pill_layer)
    pd.rounded_rectangle(
        (pill_x, pill_y, pill_x + pill_w, pill_y + pill_h),
        radius=pill_h // 2,
        fill=(acc[0], acc[1], acc[2], 36),
        outline=(acc[0], acc[1], acc[2], 145),
        width=3,
    )
    canvas = Image.alpha_composite(canvas, pill_layer)
    draw = ImageDraw.Draw(canvas)
    draw.text(
        (W // 2, pill_y + pill_h // 2 - 2),
        eyebrow_text,
        font=f_eyebrow,
        fill=(255, 232, 175, 255) if acc == (245, 184, 65) else (238, 244, 255, 255),
        anchor="mm",
    )

    # Bold 2-line conversion headline
    f_title = load_font(FONT_BOLD, 108)
    draw.text((W // 2, 312), spec["line1"], font=f_title, fill=(247, 248, 252, 255), anchor="mm")
    draw.text((W // 2, 434), spec["line2"], font=f_title, fill=(acc[0], acc[1], acc[2], 255), anchor="mm")

    # Crisp subtitle
    f_sub = load_font(FONT_REG, 42)
    draw.text((W // 2, 548), spec["sub"], font=f_sub, fill=(168, 178, 202, 255), anchor="mm")

    # Sculpted Titanium iPhone 16 Pro Device Frame holding our Nano Banana UI Screen
    screen_img = Image.open(os.path.join(DESIGN_DIR, spec["screen"])).convert("RGBA")
    phone_inner_w = 1012
    phone_inner_h = int(phone_inner_w * (screen_img.height / screen_img.width))
    # Cap height nicely so bottom bezel breathes cleanly inside 2868px
    max_inner_h = 2010
    if phone_inner_h > max_inner_h:
        phone_inner_h = max_inner_h
        phone_inner_w = int(phone_inner_h * (screen_img.width / screen_img.height))

    screen_resized = screen_img.resize((phone_inner_w, phone_inner_h), Image.Resampling.LANCZOS)

    bezel = 26
    outer_w = phone_inner_w + bezel * 2
    outer_h = phone_inner_h + bezel * 2
    phone_x = (W - outer_w) // 2
    phone_y = 670

    # Deep ambient drop shadow behind phone
    shadow_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shadow_layer)
    sd.rounded_rectangle(
        (phone_x - 16, phone_y + 24, phone_x + outer_w + 16, phone_y + outer_h + 46),
        radius=128,
        fill=(0, 0, 0, 195),
    )
    shadow_layer = shadow_layer.filter(ImageFilter.GaussianBlur(radius=48))
    canvas = Image.alpha_composite(canvas, shadow_layer)

    # Outer titanium frame
    frame_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    fd = ImageDraw.Draw(frame_layer)
    fd.rounded_rectangle(
        (phone_x, phone_y, phone_x + outer_w, phone_y + outer_h),
        radius=116,
        fill=(24, 28, 40, 255),
        outline=(255, 255, 255, 72),
        width=5,
    )
    # Subtle accent rim specular highlight
    fd.rounded_rectangle(
        (phone_x + 4, phone_y + 4, phone_x + outer_w - 4, phone_y + outer_h - 4),
        radius=112,
        outline=(acc[0], acc[1], acc[2], 78),
        width=3,
    )
    canvas = Image.alpha_composite(canvas, frame_layer)

    # Composite rounded screen inside titanium frame
    mask = rounded_mask((phone_inner_w, phone_inner_h), radius=92)
    canvas.paste(screen_resized, (phone_x + bezel, phone_y + bezel), mask)

    # Convert to pure RGB PNG (App Store Connect forbids alpha channel!)
    rgb_69 = canvas.convert("RGB")
    out69_path = os.path.join(OUT_69, spec["filename"])
    rgb_69.save(out69_path, "PNG", optimize=True)

    # Also save 6.7-inch (1290 x 2796) variant
    rgb_67 = rgb_69.resize((1290, 2796), Image.Resampling.LANCZOS)
    rgb_67.save(os.path.join(OUT_67, spec["filename"]), "PNG", optimize=True)

    # Stage 6.9-inch copy for browser subagent upload into App Store Connect
    rgb_69.save(os.path.join(UPLOAD_STAGE, spec["filename"]), "PNG", optimize=True)
    print(f"Generated {spec['filename']}: 6.9\"={rgb_69.size} ({rgb_69.mode}), 6.7\"={rgb_67.size}")

for s in SLIDES:
    build_slide(s)
print("ALL 6 APP STORE SCREENSHOTS GENERATED & STAGED!")
