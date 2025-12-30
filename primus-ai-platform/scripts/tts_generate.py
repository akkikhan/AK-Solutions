
import sys
import json
import pyttsx3

def generate(text, output_path, voice_id=None, rate=150):
    try:
        engine = pyttsx3.init()
        if voice_id:
            engine.setProperty('voice', voice_id)
        engine.setProperty('rate', rate)
        engine.save_to_file(text, output_path)
        engine.runAndWait()
        engine.stop()
        del engine
        return True
    except Exception as e:
        print(f"Error: {e}", file=sys.stderr)
        return False

if __name__ == '__main__':
    data = json.loads(sys.argv[1])
    result = generate(
        data['text'],
        data['output_path'],
        data.get('voice_id'),
        data.get('rate', 150)
    )
    sys.exit(0 if result else 1)
