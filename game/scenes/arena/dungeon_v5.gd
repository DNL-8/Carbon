extends "res://scenes/arena/arsenal_v4.gd"
## Sequential dungeon prototype: one active enemy per room.
const WAVES := [
	{"name":"Sentinela","hp":80,"speed":2.0,"damage":9,"windup":0.7,"scale":0.85,"color":Color(0.38,0.72,0.42)},
	{"name":"Guardião de Ferro","hp":125,"speed":2.6,"damage":14,"windup":0.65,"scale":1.1,"color":Color(0.7,0.42,0.16)},
	{"name":"Mestre do Abismo","hp":220,"speed":2.3,"damage":22,"windup":1.15,"scale":1.45,"color":Color(0.55,0.2,0.75)}
]
var wave := 0
var dungeon_complete := false
var dungeon_reward := false
var boss_enraged := false
var danger_ring: MeshInstance3D
var enemy_material: StandardMaterial3D
@onready var dungeon_label: Label = $HUD/Panel/VBox/Dungeon
@onready var enemy_name: Label3D = $Target/Label

func _ready() -> void:
	super._ready()
	enemy_material = StandardMaterial3D.new()
	enemy_material.roughness = 0.7
	target_mesh.material_override = enemy_material
	var ring := TorusMesh.new()
	ring.inner_radius = 2.32
	ring.outer_radius = 2.40
	var mat := StandardMaterial3D.new()
	mat.albedo_color = Color(1.0,0.17,0.12)
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	danger_ring = MeshInstance3D.new()
	danger_ring.mesh = ring
	danger_ring.material_override = mat
	target.add_child(danger_ring)
	danger_ring.position.y = 0.06
	danger_ring.visible = false
	_spawn_wave(0)
	print("CARBON_DUNGEON_V5_READY")

func _spawn_wave(index: int) -> void:
	wave = index
	var data: Dictionary = WAVES[wave]
	target_hp = int(data["hp"])
	target.visible = true
	target.position = enemy_home
	target_mesh.scale = Vector3.ONE * float(data["scale"])
	target_mesh.position.y = 0.775 * float(data["scale"])
	enemy_name.position.y = 1.85 * float(data["scale"])
	enemy_name.text = str(data["name"])
	enemy_material.albedo_color = data["color"]
	enemy_timer = 0.0
	enemy_state = "Aguardando"
	respawn_left = 0.0
	boss_enraged = false
	danger_ring.visible = false
	notice = "Onda %d: %s" % [wave + 1, data["name"]]
	notice_left = 3.0

func _physics_process(delta: float) -> void:
	if dungeon_complete:
		if Input.is_action_just_pressed(&"carbon_restart"):
			get_tree().reload_current_scene()
		return
	if not inventory_open and not dead and target_hp <= 0 and respawn_left > 0.0 and respawn_left <= delta:
		_spawn_wave(mini(wave + 1, WAVES.size() - 1))
		health = minf(100.0, health + 25.0)
		energy = minf(MAX_ENERGY, energy + 30.0)
	super._physics_process(delta)
	if dungeon_reward:
		dungeon_complete = true
		respawn_left = 0.0
		player.velocity = Vector3.ZERO
		notice = "Masmorra concluída! R para repetir."
		_update_hud()
	_update_dungeon_ui()

func _award_loot() -> void:
	if wave == WAVES.size() - 1 and not dungeon_reward:
		dungeon_reward = true
		xp += 100
		gold += 50
		if not owned.has("guardian_cape"):
			owned.append("guardian_cape")
	super._award_loot()

func _update_dungeon_ui() -> void:
	var data: Dictionary = WAVES[wave]
	dungeon_label.text = "MASMORRA DO ABISMO  |  %d/3\n%s  %d/%d HP%s" % [wave + 1, data["name"], target_hp, data["hp"], " • FÚRIA" if boss_enraged else ""]
	if dungeon_complete:
		dungeon_label.text = "MASMORRA CONCLUÍDA\nBônus: 100 XP + 50 ouro + capa"

func _update_enemy(delta: float) -> void:
	if target_hp <= 0 or dungeon_complete:
		danger_ring.visible = false
		return
	var data: Dictionary = WAVES[wave]
	var boss := wave == WAVES.size() - 1
	boss_enraged = boss and target_hp <= int(data["hp"]) / 2
	var offset := player.position - target.position
	offset.y = 0.0
	var distance := offset.length()
	var reach := 2.4 if boss else 1.75
	enemy_timer = maxf(0.0, enemy_timer - delta)
	danger_ring.visible = boss and enemy_state == "Preparando"
	enemy_material.albedo_color = Color(0.95,0.22,0.22) if enemy_state == "Preparando" else (Color(0.8,0.12,0.45) if boss_enraged else data["color"])
	if enemy_state == "Preparando":
		if enemy_timer <= 0.0:
			if distance <= reach:
				var damage := maxi(2, int(data["damage"]) + (5 if boss_enraged else 0) - _defense())
				health = maxf(0.0, health - float(damage))
				enemy_hits += 1
				notice = "%s: -%d HP" % [data["name"], damage]
				notice_left = 1.5
				if health <= 0.0:
					dead = true
					notice = "Derrotado. R para reiniciar."
			enemy_state = "Recuperando"
			enemy_timer = 0.8 if boss_enraged else 1.2
		return
	if enemy_state == "Recuperando" and enemy_timer > 0.0:
		return
	if distance <= reach - 0.3:
		enemy_state = "Preparando"
		enemy_timer = float(data["windup"])
	elif distance < 7.0 or enemy_state == "Perseguindo" or enemy_state == "Recuperando":
		enemy_state = "Perseguindo"
		var speed := float(data["speed"]) + (0.65 if boss_enraged else 0.0)
		target.position += offset.normalized() * minf(speed * delta, maxf(0.0, distance - reach + 0.4))
	else:
		enemy_state = "Aguardando"
		target.position = target.position.move_toward(enemy_home, 1.5 * delta)
