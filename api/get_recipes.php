<?php
require 'db_connect.php';
header('Content-Type: application/json; charset=utf-8');

$recipes = [];
$sql = "SELECT recipes.*, users.username FROM recipes JOIN users ON recipes.user_id = users.id ORDER BY recipes.id DESC";
$result = mysqli_query($conn, $sql);

while ($row = mysqli_fetch_assoc($result)) {
    $recipe_id = $row['id'];
    
    // Count total likes
    $sql_likes = "SELECT COUNT(*) AS total_likes FROM likes WHERE recipe_id = '$recipe_id'";
    $res_likes = mysqli_query($conn, $sql_likes);
    $likes_row = mysqli_fetch_assoc($res_likes);
    $row['likes'] = (int)$likes_row['total_likes'];
    
    // Check if current user liked this recipe
    $row['liked_by_me'] = false;
    if (isset($_SESSION['user_id'])) {
        $current_user_id = $_SESSION['user_id'];
        $sql_my_like = "SELECT id FROM likes WHERE user_id = '$current_user_id' AND recipe_id = '$recipe_id'";
        $res_my_like = mysqli_query($conn, $sql_my_like);
        if (mysqli_num_rows($res_my_like) > 0) {
            $row['liked_by_me'] = true;
        }
    }
    
    $recipes[] = $row;
}

echo json_encode($recipes);
?>