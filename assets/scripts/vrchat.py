from PIL import Image, ImageDraw, ImageFont
import os

folder = r"..\vrchat"
max_width = 1920
max_height = 1080
quality = 75
valid_extensions = (".png", ".jpg", ".jpeg")

image_files = [
    file for file in os.listdir(folder)
    if file.lower().endswith(valid_extensions)
]
image_files.sort(key=lambda file: os.path.getmtime(os.path.join(folder, file)))

existing_numbers = []
for file in os.listdir(folder):
    if file.lower().endswith(".webp"):
        try:
            name_part = os.path.splitext(file)[0]
            number = int(name_part.split()[-1])
            existing_numbers.append(number)
        except (ValueError, IndexError):
            pass

next_number = max(existing_numbers, default=0) + 1

font_path = os.path.expandvars(r"%LOCALAPPDATA%\Microsoft\Windows\Fonts\EduTASBeginner-VariableFont_wght.ttf")
try:
    font = ImageFont.truetype(font_path, 18)
except IOError:
    font = ImageFont.load_default()

for file in image_files:
    input_path = os.path.join(folder, file)
    output_path = os.path.join(folder, f"vrchat {next_number}.webp")

    image_object = Image.open(input_path).convert("RGB")

    image_object.thumbnail(
        (max_width, max_height),
        Image.Resampling.LANCZOS
    )

    draw = ImageDraw.Draw(image_object)
    text = "@MintDraccoon"

    bounding_box = draw.textbbox((0, 0), text, font=font)
    text_width = bounding_box[2] - bounding_box[0]
    text_height = bounding_box[3] - bounding_box[1]

    margin = 12
    x = image_object.width - text_width - margin
    y = image_object.height - text_height - margin

    draw.text(
        (x, y),
        text,
        font=font,
        fill=(173, 235, 179)
    )

    image_object.save(output_path, "WEBP", quality=quality, method=6)
    print(f"{file} -> vrchat {next_number}.webp")
    next_number += 1

print("Done!")
