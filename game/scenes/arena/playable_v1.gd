extends Node3D
## Prototype isolated from the original Carbon arena.
const MOVE_SPEED := 4.5
const RUN_SPEED := 7.0
const MAX_ENERGY := 100.0
const ATTACK_RANGE := 2.4
const ATTACK_COST := 15.0
const ATTACK_DAMAGE := 25
const GRAVITY := 18.0

@onready var player: CharacterBody3D = $Player
@onready var murim: Node3D = $Player/Visual/Murim
@onready var cacador: Node3D = $Player/Visual/Cacador
@onready var visual: Node3D = $Player/Visual
@onready var camera: Camera3D = $Camera3D
@onready var target: Node3D = $Target
@onready var target_mesh: MeshInstance3D = $Target/Mesh
@onready var title_label: Label = $HUD/Panel/VBox/Title
@onready var health_bar: ProgressBar = $HUD/Panel/VBox/Health
@onready var energy_bar: ProgressBar = $HUD/Panel/VBox/Energy
@onready var target_label: Label = $HUD/Panel/VBox/TargetStatus
@onready var info: Label = $HUD/Panel/VBox/Info
var active_character := "Murim"
var health := 100.0
var energy := MAX_ENERGY
var target_hp := 100
var attack_count := 0
var attack_left := 0.0
var respawn_left := 0.0
var camera_angle := 0.0
var notice := "Aproxime-se do alvo para atacar."
var notice_left := 4.0

func _ready() -> void:
	_bind(&"carbon_left", [KEY_A, KEY_LEFT])
	_bind(&"carbon_right", [KEY_D, KEY_RIGHT])
	_bind(&"carbon_forward", [KEY_W, KEY_UP])
	_bind(&"carbon_back", [KEY_S, KEY_DOWN])
	_bind(&"carbon_run", [KEY_SHIFT])
	_bind(&"carbon_switch", [KEY_TAB])
	_bind(&"carbon_attack", [KEY_SPACE])
	_bind(&"carbon_cultivate", [KEY_F])
	_bind(&"carbon_orbit_left", [KEY_Q])
	_bind(&"carbon_orbit_right", [KEY_E])
	for model in [murim, cacador]:
		var anim: AnimationPlayer = model.get_node("AnimationPlayer")
		for clip in [&"idle", &"cultivate"]:
			if anim.has_animation(clip):
				anim.get_animation(clip).loop_mode = Animation.LOOP_LINEAR
	_select_character("Murim")
	camera.position = player.position + Vector3(0, 5.5, 8)
	camera.look_at(player.position + Vector3.UP)
	_update_hud()
	print("CARBON_PLAYABLE_READY")

func _bind(action: StringName, keys: Array) -> void:
	if InputMap.has_action(action):
		return
	InputMap.add_action(action)
	for key in keys:
		var event := InputEventKey.new()
		event.physical_keycode = key
		InputMap.action_add_event(action, event)

func _anim() -> AnimationPlayer:
	return (murim if active_character == "Murim" else cacador).get_node("AnimationPlayer") as AnimationPlayer

func _select_character(character: String) -> void:
	active_character = character
	murim.visible = character == "Murim"
	cacador.visible = not murim.visible
	(murim.get_node("AnimationPlayer") as AnimationPlayer).stop()
	(cacador.get_node("AnimationPlayer") as AnimationPlayer).stop()
	attack_left = 0.0
	_anim().play(&"idle")
	_update_hud()

func _physics_process(delta: float) -> void:
	if Input.is_action_just_pressed(&"carbon_switch") and attack_left <= 0.0:
		_select_character("Cacador" if active_character == "Murim" else "Murim")
	var orbit := Input.get_axis(&"carbon_orbit_left", &"carbon_orbit_right")
	camera_angle += orbit * delta * 1.6
	var axis := Input.get_vector(&"carbon_left", &"carbon_right", &"carbon_forward", &"carbon_back")
	var direction := Vector3(axis.x, 0, axis.y).rotated(Vector3.UP, camera_angle)
	var speed := RUN_SPEED if Input.is_action_pressed(&"carbon_run") else MOVE_SPEED
	attack_left = maxf(0.0, attack_left - delta)
	if Input.is_action_just_pressed(&"carbon_attack") or Input.is_action_just_pressed(&"carbon_mouse_attack"):
		_attack()
	if attack_left > 0.0:
		direction = Vector3.ZERO
	player.velocity.x = direction.x * speed
	player.velocity.z = direction.z * speed
	if not player.is_on_floor():
		player.velocity.y -= GRAVITY * delta
	else:
		player.velocity.y = -0.1
	player.move_and_slide()
	player.position.x = clampf(player.position.x, -9.0, 9.0)
	player.position.z = clampf(player.position.z, -9.0, 9.0)
	if direction.length_squared() > 0.01:
		visual.rotation.y = lerp_angle(visual.rotation.y, atan2(direction.x, direction.z), minf(delta * 12.0, 1.0))
	if attack_left <= 0.0:
		var cultivating := Input.is_action_pressed(&"carbon_cultivate") and direction.length_squared() < 0.01
		var desired: StringName = &"cultivate" if cultivating else &"idle"
		if _anim().current_animation != desired:
			_anim().play(desired, 0.15)
		energy = minf(MAX_ENERGY, energy + (22.0 if cultivating else 6.0) * delta)
	if respawn_left > 0.0:
		respawn_left -= delta
		if respawn_left <= 0.0:
			target_hp = 100
			target.visible = true
	if notice_left > 0.0:
		notice_left -= delta
		if notice_left <= 0.0:
			notice = "Espaço / clique: atacar | F: cultivar"
	var offset := Vector3(0, 5.5, 8).rotated(Vector3.UP, camera_angle)
	camera.position = camera.position.lerp(player.position + offset, 1.0 - exp(-8.0 * delta))
	camera.look_at(player.position + Vector3(0, 1.0, 0))
	_update_hud()

func _attack() -> void:
	if attack_left > 0.0:
		return
	if energy < ATTACK_COST:
		notice = "Energia insuficiente. Segure F para recuperar."
		notice_left = 2.0
		return
	energy -= ATTACK_COST
	attack_count += 1
	attack_left = 0.59
	_anim().play(&"attack", 0.05)
	if target_hp > 0 and player.position.distance_to(target.position) <= ATTACK_RANGE:
		target_hp = maxi(0, target_hp - ATTACK_DAMAGE)
		notice = "Acerto! -%d HP" % ATTACK_DAMAGE
		if target_hp == 0:
			target.visible = false
			respawn_left = 3.0
			notice = "Alvo derrotado! Retorno em 3 s."
	else:
		notice = "Ataque fora do alcance."
	notice_left = 2.0

func _update_hud() -> void:
	title_label.text = "CARBON  /  " + ("MURIM" if active_character == "Murim" else "CAÇADOR")
	health_bar.value = health
	energy_bar.value = energy
	target_label.text = "ALVO  %d/100 HP  |  Ataques: %d" % [target_hp, attack_count]
	info.text = notice

func _enter_tree() -> void:
	if not InputMap.has_action(&"carbon_mouse_attack"):
		InputMap.add_action(&"carbon_mouse_attack")
		var event := InputEventMouseButton.new()
		event.button_index = MOUSE_BUTTON_LEFT
		InputMap.action_add_event(&"carbon_mouse_attack", event)
