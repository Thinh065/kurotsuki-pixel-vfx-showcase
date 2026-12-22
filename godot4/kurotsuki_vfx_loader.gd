@tool
class_name KuroTsukiVfxLoader
extends Node
## Drop-in Godot 4 helper to build SpriteFrames from KuroTsuki Pixel 64x64 horizontal PNG strips
## and pair them 1:1 with frame-synced Stereo 48kHz WAV SFX.
##
## Full 1,000 VFX + SFX Pack: https://trannhatthinh.itch.io/mega-1000-pixel-vfx-pack
## Free sampler (30 VFX, 10 SFX): https://trannhatthinh.itch.io/free-pixel-vfx-sfx-sampler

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

	@warning_ignore("integer_division")
	var frame_count := sheet_texture.get_width() / CELL_SIZE
	for i in range(frame_count):
		var atlas := AtlasTexture.new()
		atlas.atlas = sheet_texture
		atlas.region = Rect2(i * CELL_SIZE, 0, CELL_SIZE, CELL_SIZE)
		sf.add_frame(anim_name, atlas)
	return sf


## Spawns the effect at a global position and frees it once the sound tail is over.
## The effect is a child of [param parent], so pass a node that outlives it (the level, not a dying enemy).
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
	sprite.scale = Vector2(pixel_scale, pixel_scale)
	sprite.sprite_frames = build_sprite_frames(sheet_texture, &"play", fps, loop)
	parent.add_child(sprite)
	# Set this after add_child(): without a parent, global_position is stored as a local offset.
	sprite.global_position = pos.round()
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
			# Pauses with the game, and ignores Engine.time_scale because audio does too.
			await sprite.get_tree().create_timer(tail, false, false, true).timeout
			if is_instance_valid(sprite):
				sprite.queue_free()
		)
	return sprite
