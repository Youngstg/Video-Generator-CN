#!/bin/sh
export PATH="/usr/bin:$PATH:$LEMO_SHIMS"
exec sh "$LEMO_SCRIPT" "$@"
