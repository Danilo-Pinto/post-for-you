<?php
include('./settings/database.php');
include('./settings/auth.php');

$token = apache_request_headers()['Authorization'] ?? '';
$user = userFromToken($mysqli, $token);

if($user === null){
    header("HTTP/1.1 401");
    echo json_encode(array());
    exit;
}

$stmt = mysqli_prepare($mysqli, "SELECT * FROM posts WHERE author = ? ORDER BY id DESC");
mysqli_stmt_bind_param($stmt, "s", $user);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);

$rows = array();
while($r = mysqli_fetch_assoc($result)) {
    $rows[] = $r;
}
mysqli_stmt_close($stmt);

echo json_encode($rows);


?>
