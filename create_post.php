<?php
include('./settings/database.php');
include('./settings/erroMsg.php');
include('./settings/auth.php');

$target_file = './images/'.basename($_FILES['image']['name']);
$type_of_img = strtolower(pathinfo($target_file,PATHINFO_EXTENSION));
$check_img = getimagesize($_FILES['image']['tmp_name']);

$title = $_POST['title'];
$token = apache_request_headers()['Authorization'] ?? '';
$user = userFromToken($mysqli, $token);


if($check_img){

    $array_types = array("jpg","jpeg","png","gif");

    if(in_array($type_of_img, $array_types)){

        if($user === null){
            erroMsg("Não autorizado");
        }elseif(move_uploaded_file($_FILES['image']['tmp_name'], $target_file)){
            $data = 'http://'.$_SERVER['HTTP_HOST'].substr($target_file, 1);

            $stmt = mysqli_prepare($mysqli, "INSERT INTO posts (photo, title, author) VALUES(?, ?, ?)");
            mysqli_stmt_bind_param($stmt, "sss", $data, $title, $user);
            $upload = mysqli_stmt_execute($stmt);
            mysqli_stmt_close($stmt);

            if($upload){
                header("HTTP/1.1 200 OK");
            }else{
                erroMsg("Algo deu errado!");
            }

        }else{
            erroMsg("Algo deu errado!");
        }
    }else{
        erroMsg("Tipo de arquivo inválido");
    }

}else{
    erroMsg("Arquivo inválido");
}

?>
