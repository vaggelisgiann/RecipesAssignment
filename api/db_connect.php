<?php
session_start();
$host = "localhost";
$user = "root";
$pass = "";
$dbname = "trapeza_db";

$conn = mysqli_connect($host, $user, $pass, $dbname);
if (!$conn) {
    header('Content-Type: application/json; charset=utf-8');
    die(json_encode(["success" => false, "message" => "Database connection failed."]));
}
mysqli_set_charset($conn, "utf8mb4");
?>