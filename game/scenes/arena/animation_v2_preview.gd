extends Node3D
const CLIPS: Array[StringName] = [&"idle", &"walk", &"run", &"dodge", &"attack", &"cultivate"]
@onready var players: Array[AnimationPlayer] = [$Murim/AnimationPlayer, $Cacador/AnimationPlayer]
@onready var caption: Label = $HUD/Caption
var clip_index := 0
var preview_elapsed := 0.0
var autoplay := true
func _ready() -> void:
	for player in players:
		for clip in CLIPS:
			if not player.has_animation(clip):
				push_error("Missing animation: " + str(clip))
				return
			if clip in [&"idle", &"walk", &"run", &"cultivate"]:
				player.get_animation(clip).loop_mode = Animation.LOOP_LINEAR
	_select_clip(0)
	print("CARBON_ANIMATION_V2_READY")

func _process(delta: float) -> void:
	if autoplay:
		preview_elapsed += delta
		if preview_elapsed >= 3.0:
			_select_clip((clip_index + 1) % CLIPS.size())

func _unhandled_key_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo:
		if event.keycode >= KEY_1 and event.keycode <= KEY_6:
			autoplay = false
			_select_clip(event.keycode - KEY_1)
		elif event.keycode == KEY_SPACE:
			autoplay = not autoplay
			_select_clip(clip_index)

func _select_clip(index: int) -> void:
	clip_index = clampi(index, 0, CLIPS.size() - 1)
	preview_elapsed = 0.0
	for player in players:
		player.stop()
		player.play(CLIPS[clip_index])
	caption.text = "CARBON ANIMATION V2  /  " + str(CLIPS[clip_index]).to_upper() + "\n1 Idle  •  2 Walk  •  3 Run  •  4 Dodge  •  5 Attack  •  6 Cultivate  |  Espaço: modo automático"
