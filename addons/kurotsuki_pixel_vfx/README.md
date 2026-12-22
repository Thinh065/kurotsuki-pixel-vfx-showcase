# KuroTsuki Pixel VFX Loader (Godot 4)

Plays a 64x64 horizontal PNG strip as an `AnimatedSprite2D` with nearest filtering, starts the matching sound, and frees both once the sound has finished.

```gdscript
var sheet := preload("res://vfx/006_rising_uppercut_arc__solar_ember_sheet.png")
var sfx := preload("res://sfx/sfx_006_rising_uppercut_arc.wav")

KuroTsukiVfxLoader.spawn_vfx_with_sfx(self, target.global_position, sheet, sfx, 15.0, false, 2)
```

- `KuroTsukiVfxLoader` is a global class. You can call it without enabling the plugin.
- The effect becomes a child of the first argument. Pass a node that outlives the effect, such as the level.
- For a loop, pass `true` as the sixth argument, set Loop Mode to Forward on the WAV import, and free the returned node yourself.
- 100 sample sprites and 10 sounds are in the `samples/` folder of the repository: https://github.com/Thinh065/kurotsuki-pixel-vfx-showcase

MIT license, see `LICENSE`.
