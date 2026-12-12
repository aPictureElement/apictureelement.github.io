from pathlib import Path
import json
import random


# Folder containing the images
IMAGE_FOLDER = Path(__file__).parent / "images"

# File that will be generated
MANIFEST_FILE = Path(__file__).parent / "manifest.json"

# Image formats to include
IMAGE_EXTENSIONS = {
    ".jpg",
    ".jpeg",
    ".png",
    ".gif",
    ".webp"
}


def generate_manifest():

    # Find all images in the images folder
    images = [
        file.name
        for file in IMAGE_FOLDER.iterdir()
        if file.is_file()
        and file.suffix.lower() in IMAGE_EXTENSIONS
    ]

    # Randomize the order
    random.shuffle(images)

    # Write manifest.json
    with open(MANIFEST_FILE, "w", encoding="utf-8") as file:
        json.dump(
            images,
            file,
            indent=4,
            ensure_ascii=False
        )

    print(f"Found {len(images)} images.")
    print(f"Manifest generated: {MANIFEST_FILE}")


if __name__ == "__main__":
    generate_manifest()