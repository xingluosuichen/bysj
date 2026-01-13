<?php
$hash = '$2y$10$3UkyBMw8Lekq7AMx/41TSuxVaInhK0G7NJo4EHBfCsaq7u6/XDSKC';
$result = password_verify('123456', $hash);
var_dump($result); // 应输出 bool(true)
?>