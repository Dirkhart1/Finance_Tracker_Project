drop database if exists test;
create database if not exists test;

use test;

create table users
  (
  id integer unsigned auto_increment primary key,
  username varchar(150) unique not null,
  password varchar(150) not null,
  date_created varchar(10) not null
  );
insert into users values
  (null, 'admin', 'password', '09/17/2026');

create table roles
  (
  role_id integer unsigned auto_increment primary key,
  username varchar(150) unique not null,
  password varchar(150) not null
  );
#insert into roles values
#  ();

create table accounts
  (
  id integer unsigned auto_increment primary key,
  user_id integer unsigned not null,
  name varchar(150) not null,
  account_type varchar(50) not null,
  balance double not null,
  currency_type varchar(50) not null,
  date_created varchar(10) not null,
  foreign key (user_id) references users(id) on delete cascade
  );
#insert into accounts values 
#  ();

create table transactions
  (
  id integer unsigned auto_increment primary key,
  account_id integer unsigned not null,
  transaction_type varchar(50) not null,
  amount double not null,
  description varchar(150),
  payee varchar(150),
  date_created varchar(10) not null,
  foreign key (account_id) references accounts(id) on delete cascade
  );
#insert into transactions values
#  ();
  
drop user if exists 'visitor'@'localhost';
grant select on test.users to 'visitor'@'localhost' identified by '12345';