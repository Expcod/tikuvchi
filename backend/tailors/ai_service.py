from gradio_client import Client, handle_file
import traceback
import logging
import os
from PIL import Image

logger = logging.getLogger(__name__)

def _ensure_standard_image_format(image_path: str) -> str:
    """Converts images like .avif or .webp into .png for HuggingFace compatibility."""
    valid_exts = ['.jpg', '.jpeg', '.png']
    _, ext = os.path.splitext(image_path)
    if ext.lower() in valid_exts:
        return image_path
        
    # Convert to PNG
    new_path = image_path.rsplit('.', 1)[0] + '.png'
    if not os.path.exists(new_path):
        with Image.open(image_path) as img:
            img.convert("RGB").save(new_path, "PNG")
    return new_path

def generate_try_on_image(human_image_path: str, garm_image_path: str) -> str:
    """
    Sends images to the 'yisol/IDM-VTON' Gradio space for virtual try-on.
    Returns the URL or file path of the generated result.
    """
    try:
        # Pre-process modern formats (like AVIF) into universally supported PNGs
        human_img = _ensure_standard_image_format(human_image_path)
        garm_img = _ensure_standard_image_format(garm_image_path)
        
        # Get optional HF token to bypass free-tier quotas
        hf_token = os.environ.get("HF_TOKEN") or None
        
        # Connect to the HuggingFace Spaces API for IDM-VTON (Public Yisol original space)
        if hf_token:
            client = Client("yisol/IDM-VTON", token=hf_token)
        else:
            client = Client("yisol/IDM-VTON")
        
        result = client.predict(
            dict={"background": handle_file(human_img), "layers": [], "composite": None},
            garm_img=handle_file(garm_img),
            garment_des="Clothes",
            is_checked=True,
            is_checked_crop=False,
            denoise_steps=30,
            seed=42,
            api_name="/tryon"
        )
        
        if isinstance(result, tuple) and len(result) > 0:
            return result[0]
        return str(result)
    except Exception as e:
        logger.error(f"Error during AI Try-On API call: {str(e)}")
        traceback.print_exc()
        raise ValueError(f"AI Service Temporarily Unavailable: {str(e)}")
