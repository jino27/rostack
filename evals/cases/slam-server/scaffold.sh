#!/bin/bash
# Puts the starting project in the empty work folder.
set -e
cp -r "$(dirname "${BASH_SOURCE[0]}")/../../fixtures/slam-start/." .
