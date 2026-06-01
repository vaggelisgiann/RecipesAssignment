<?php
require 'db_connect.php';
header('Content-Type: application/json; charset=utf-8');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(["success" => false, "message" => "Unauthorized action."]);
    exit;
}

if (!isset($_POST['title']) || !isset($_POST['description']) || !isset($_POST['ingredients']) || !isset($_POST['instructions'])) {
    echo json_encode(["success" => false, "message" => "Please fill in all fields."]);
    exit;
}

$user_id = $_SESSION['user_id'];
$title = mysqli_real_escape_string($conn, $_POST['title']);
$description = mysqli_real_escape_string($conn, $_POST['description']);
$ingredients = mysqli_real_escape_string($conn, $_POST['ingredients']);
$instructions = mysqli_real_escape_string($conn, $_POST['instructions']);

$image_name = null;
if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
    $ext = pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION);
    $image_name = time() . '_' . uniqid() . '.' . $ext;
    $target = '../uploads/' . $image_name;
    move_uploaded_file($_FILES['image']['tmp_name'], $target);
}

$sql = "INSERT INTO recipes (user_id, title, description, ingredients, instructions, image_path) VALUES ('$user_id', '$title', '$description', '$ingredients', '$instructions', '$image_name')";
if (mysqli_query($conn, $sql)) {
    echo json_encode(["success" => true, "message" => "Recipe saved successfully!"]);
} else {
    echo json_encode(["success" => false, "message" => "Error saving to database."]);
}
?>