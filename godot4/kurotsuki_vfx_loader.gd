@tool
class_name KuroTsukiVfxLoader
extends Node
## Drop-in Godot 4 helper to build SpriteFrames from KuroTsuki Pixel 64x64 horizontal PNG strips
## and pair them 1:1 with frame-synced Stereo 48kHz WAV SFX.
##
## Full 1,000 Pixel VFX Pack: https://trannhatthinh.itch.io/mega-1000-pixel-vfx-pack
## Full 1,000 Stereo SFX Pack: https://trannhatthinh.itch.io/1000-stereo-game-sfx-pack

const CELL_SIZE := 64

static func build_sprite_frames(
	sheet_texture: Texture2D,
	anim_name: StringName = &"play",
	fps: float = 15.0,
	loop: bool = false
) -> SpriteFrames:
	var sf := SpriteFrames.new()
	if not sf.has_animation(anim_name):
		sf.add_animation(anim_name)
	sf.set_animation_speed(anim_name, fps)
	sf.set_animation_loop(anim_name, loop)

	var frame_count := int(sheet_texture.get_width() / CELL_SIZE)
	for i in range(frame_count):
		var atlas := AtlasTexture.new()
		atlas.atlas = sheet_texture
		atlas.region = Rect2(i * CELL_SIZE, 0, CELL_SIZE, CELL_SIZE)
		sf.add_frame(anim_name, atlas)
	return sf


static func spawn_vfx_with_sfx(
	parent: Node,
	pos: Vector2,
	sheet_texture: Texture2D,
	sfx_stream: AudioStream = null,
	fps: float = 15.0,
	loop: bool = false,
	pixel_scale: int = 2
) -> AnimatedSprite2D:
	var sprite := AnimatedSprite2D.new()
	sprite.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	sprite.global_position = pos.round()
	sprite.scale = Vector2(pixel_scale, pixel_scale)
	sprite.sprite_frames = build_sprite_frames(sheet_texture, &"play", fps, loop)
	parent.add_child(sprite)
	sprite.play(&"play")

	var player: AudioStreamPlayer2D = null
	if sfx_stream != null:
		player = AudioStreamPlayer2D.new()
		player.stream = sfx_stream
		player.pitch_scale = randf_range(0.97, 1.03)
		sprite.add_child(player)
		player.play()

	if not loop:
		sprite.animation_finished.connect(func():
			# Hide the sprite through its alpha and let the sound tail ring out before freeing.
			sprite.self_modulate.a = 0.0
			var tail := 0.05
			if player != null and player.playing:
				tail += maxf(0.0, (player.stream.get_length() - player.get_playback_position()) / player.pitch_scale)
			await parent.get_tree().create_timer(tail).timeout
			if is_instance_valid(sprite):
				sprite.queue_free()
		)
	return sprite
