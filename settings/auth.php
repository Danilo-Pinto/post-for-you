<?php
// Shared auth helper for the PHP endpoints.
// Resolves the Authorization token (sent by the JS app) to a username
// using a prepared statement — never string-interpolated SQL.
function userFromToken($mysqli, $token) {
    if (!$token) {
        return null;
    }
    $stmt = mysqli_prepare($mysqli, "SELECT username FROM login WHERE token = ?");
    mysqli_stmt_bind_param($stmt, "s", $token);
    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);
    $row = $result ? mysqli_fetch_assoc($result) : null;
    mysqli_stmt_close($stmt);
    return $row ? $row['username'] : null;
}
?>
