import streamlit as st
import streamlit.components.v1 as components


st.set_page_config(page_title="5G Numerology App", layout="wide")
st.title("5G Numerology App")

# The existing HTML/CSS/JavaScript application is served through GitHub Pages
# and displayed inside this Streamlit application.
components.iframe(
    "https://indulekhakp.github.io/5G-NUMEROLOGY-APP/",
    height=850,
    scrolling=True,
)
