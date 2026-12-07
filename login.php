<?php
include('./settings/database.php');
include('./settings/erroMsg.php');

$user = $_POST['user'];
$pass = $_POST['pass'];

if($user == "" || $pass == ""){
    header("HTTP/1.1  400");
}else{

    // Prepared statement: user input is bound, never interpolated into SQL.
    $stmt = mysqli_prepare($mysqli, "SELECT username, email, password, token FROM login WHERE username = ?");
    mysqli_stmt_bind_param($stmt, "s", $user);
    mysqli_stmt_execute($stmt);
    $login = mysqli_stmt_get_result($stmt);
    $row = $login ? mysqli_fetch_assoc($login) : null;
    mysqli_stmt_close($stmt);

    // Passwords are stored with password_hash() (see logup.php), not md5.
    if(is_array($row) && !empty($row) && password_verify($pass, $row['password'])){
        echo json_encode(array(
            "username" => $row['username'],
            "email" => $row['email'],
            "token" => $row['token'],
        ));
    }else{
        erroMsg("Usuário ou senha incorreto!");
    }

}

?>
