from gradio_client import Client, handle_file
import traceback

def try_on_clothes(human_image_url: str, garm_image_url: str) -> str:
    """
    Sends images to the 'yinsman/IDM-VTON' Gradio space for virtual try-on.
    Returns the URL or file path of the generated result.
    """
    try:
        # Connect to the HuggingFace Spaces API for IDM-VTON
        client = Client("yinsman/IDM-VTON")
        
        result = client.predict(
            dict={"background": handle_file(human_image_url), "layers": [], "composite": None},
            garm_img=handle_file(garm_image_url),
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
        print("Error during AI Try-On API call:")
        traceback.print_exc()
        return None
