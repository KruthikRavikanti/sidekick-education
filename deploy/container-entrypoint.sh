#!/bin/sh
set -eu
# Protect newly created databases, journal files, uploads and backup archives.
umask 077
exec "$@"
