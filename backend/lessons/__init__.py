"""Guided lessons: a short lesson that plays like a video, made from one problem on a child's own page.

A lesson is data, never code. One player draws every lesson from a kit of pieces (backend/lessons/engine).
After an upload is read, a model writes a lesson script for one problem the child missed; plain code decides
whether it may be shown: it re-works the math, checks the script against the kit, voices it, listens back,
and plays it through with a robot. A lesson that fails any step is never shown, and the page works without it.
"""
