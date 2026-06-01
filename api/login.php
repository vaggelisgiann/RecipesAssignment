<?php
require 'db_connect.php';
header('Content-Type: application/json; charset=utf-8');

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['username']) || !isset($data['password'])) {
    echo json_encode(["success" => false, "message" => "Please fill in all fields."]);
    exit;
}

$username = mysqli_real_escape_string($conn, $data['username']);
$password = $data['password'];

$result = mysqli_query($conn, "SELECT * FROM users WHERE username='$username'");
if (mysqli_num_rows($result) === 1) {
    $user = mysqli_fetch_assoc($result);
    if (password_verify($password, $user['password'])) {
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['username'] = $user['username'];
        echo json_encode(["success" => true, "username" => $user['username']]);
        exit;
    }
}

echo json_encode(["success" => false, "message" => "Invalid login credentials."]);
?>