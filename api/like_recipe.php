<?php
require 'db_connect.php';
header('Content-Type: application/json; charset=utf-8');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(["success" => false, "message" => "You must be logged in to like recipes."]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);
if (!isset($data['recipe_id'])) {
    echo json_encode(["success" => false, "message" => "Missing recipe ID."]);
    exit;
}

$user_id = $_SESSION['user_id'];
$recipe_id = intval($data['recipe_id']);

$check = mysqli_query($conn, "SELECT id FROM likes WHERE user_id = '$user_id' AND recipe_id = '$recipe_id'");
if (mysqli_num_rows($check) > 0) {
    $sql = "DELETE FROM likes WHERE user_id = '$user_id' AND recipe_id = '$recipe_id'";
    if (mysqli_query($conn, $sql)) {
        echo json_encode(["success" => true, "action" => "unliked"]);
    } else {
        echo json_encode(["success" => false, "message" => "Error removing like."]);
    }
} else {
    $sql = "INSERT INTO likes (user_id, recipe_id) VALUES ('$user_id', '$recipe_id')";
    if (mysqli_query($conn, $sql)) {
        echo json_encode(["success" => true, "action" => "liked"]);
    } else {
        echo json_encode(["success" => false, "message" => "Error adding like."]);
    }
}
?>