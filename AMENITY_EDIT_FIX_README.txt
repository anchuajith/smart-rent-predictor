HomeWorth amenity edit compatibility fix

Extract this ZIP into your project root and merge/overwrite the two included files.

This fixes editing existing properties that contain amenities no longer present in the current configurable amenity list. Existing amenities are displayed as checkboxes and accepted for that property's update. New properties still accept only currently configured amenities.

No database migration or npm package is required. Restart backend and frontend after applying.
