<?php
include('./settings/database.php');
include('./settings/erroMsg.php');
include('./settings/auth.php');

$id_post = $_POST['id_post'];
$token = apache_request_headers()['Authorization'] ?? '';

if($token == "" || $id_post == ""){
    header('HTTP/1.1 400');
}else{
    $user = userFromToken($mysqli, $token);

    if($user === null){
        erroMsg("Não autorizado");
    }else{
        $stmt = mysqli_prepare($mysqli, "DELETE FROM posts WHERE id = ? AND author = ?");
        $id = intval($id_post);
        mysqli_stmt_bind_param($stmt, "is", $id, $user);
        $result = mysqli_stmt_execute($stmt);
        mysqli_stmt_close($stmt);

        if($result){
            header('HTTP/1.1 200 OK');
        }else{
            erroMsg("Algo deu errado!");
        }
    }

}

?>
