extends SceneTree

func _initialize() -> void:
	call_deferred("_run")

func _has_mesh(node: Node) -> bool:
	if node is MeshInstance3D and node.mesh != null:
		return true
	for child in node.get_children():
		if _has_mesh(child):
			return true
	return false

func _run() -> void:
	var packed := load("res://scenes/arena/arena.tscn") as PackedScene
	if packed == null:
		push_error("Arena não carregou")
		quit(1)
		return
	var arena := packed.instantiate()
	root.add_child(arena)
	var player := arena.get_node_or_null("Player") as CharacterBody3D
	var murim := arena.get_node_or_null("MurimPreview")
	var cacador := arena.get_node_or_null("CacadorPreview")
	if player == null or murim == null or cacador == null or not _has_mesh(murim) or not _has_mesh(cacador):
		push_error("Jogador ou GLBs ausentes")
		quit(1)
		return
	for i in range(45):
		await physics_frame
	if not player.is_on_floor():
		push_error("Colisão com o chão falhou")
		quit(1)
		return
	var start_x := player.position.x
	Input.action_press("ui_right")
	for i in range(30):
		await physics_frame
	Input.action_release("ui_right")
	if player.position.x <= start_x + 0.5:
		push_error("Movimento de teste falhou")
		quit(1)
		return
	print("CARBON_NATIVE_SMOKE_OK")
	arena.queue_free()
	await process_frame
	quit(0)
