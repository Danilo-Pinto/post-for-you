<?php
include('./settings/database.php');
include('./settings/erroMsg.php');

$user = $_POST['user'];
$email = $_POST['email'];
$pass = $_POST['pass'];

if($user == "" || $pass == "" || $email == ""){
    header("HTTP/1.1  400");
}else{

    $stmt = mysqli_prepare($mysqli, "SELECT username, email FROM login WHERE username = ? OR email = ?");
    mysqli_stmt_bind_param($stmt, "ss", $user, $email);
    mysqli_stmt_execute($stmt);
    $isAccount = mysqli_stmt_get_result($stmt);
    $exists = $isAccount && mysqli_num_rows($isAccount) != 0;
    mysqli_stmt_close($stmt);

    if($exists){

        erroMsg("Email ou Usuário já cadastrada !");

    }else{
        // password_hash (bcrypt by default) instead of md5, and a random
        // 64-char token instead of the predictable md5(username).
        $hash = password_hash($pass, PASSWORD_DEFAULT);
        $token = bin2hex(random_bytes(32));

        $stmt = mysqli_prepare($mysqli, "INSERT INTO login(email, username, password, token) VALUES(?, ?, ?, ?)");
        mysqli_stmt_bind_param($stmt, "ssss", $email, $user, $hash, $token);
        $isCreated = mysqli_stmt_execute($stmt);
        mysqli_stmt_close($stmt);

        if($isCreated){
            header("HTTP/1.1  200 OK");
            $return  = array("token"=>$token,"user"=>$user);
            echo json_encode($return);

        }else{
            header("HTTP/1.1  400");
        }

    }
}

?>
