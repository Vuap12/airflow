from __future__ import annotations

USAGE_STRINGS = {
    "NSMicrophoneUsageDescription": "Airflow listens to what you ask it to do. The audio is transcribed on this Mac, and goes to your provider only in a live conversation.",
    "NSAppleEventsUsageDescription": "Airflow asks your browser to go to the page you name, in the tab that is open.",
    "NSAccessibilityUsageDescription": "Airflow needs Accessibility to press and type for you on this Mac, only while a command runs.",
    "NSSpeechRecognitionUsageDescription": "Airflow transcribes your voice on this Mac.",
}
# The same questions in Spanish: macOS shows them in the language of the person's system.
USAGE_STRINGS_ES = {
    "NSMicrophoneUsageDescription": "Airflow escucha lo que le pedís. El audio se transcribe en esta Mac, y va a tu proveedor solo en una conversación en vivo.",
    "NSAppleEventsUsageDescription": "Airflow le pide a tu navegador que vaya a la página que nombrás, en la pestaña que está abierta.",
    "NSAccessibilityUsageDescription": "Airflow necesita Accesibilidad para apretar y escribir por vos en esta Mac, solo mientras corre un pedido.",
    "NSSpeechRecognitionUsageDescription": "Airflow transcribe tu voz en esta Mac.",
}
