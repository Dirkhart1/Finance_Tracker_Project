drop database if exists finance;
create database if not exists finance;

use finance;

create table users
  (
  id integer unsigned auto_increment primary key,
  username varchar(150) unique not null,
  password varchar(150) not null,
  created_date DATE DEFAULT (CURDATE()) not null
  );
insert into users values
  (null, 'admin', 'password', CURDATE());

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
  created_date DATE DEFAULT (CURDATE()),
  foreign key (user_id) references users(id) on delete cascade
  );
  
insert into accounts values 
  (null, 1, 'salary', 'checkings', 157.00, 'USD', null);

create table transactions
  (
  id integer unsigned auto_increment primary key,
  account_id integer unsigned not null,
  transaction_type varchar(50) not null,
  amount double not null,
  description varchar(150),
  payee varchar(150),
  created_date DATE DEFAULT (CURDATE()),
  foreign key (account_id) references accounts(id) on delete cascade
  );
insert into transactions values
  (null, 1, 'Income', 66.00, 'Salary', 'Employer', null);

--- grant select on finance.users to 'visitor'@'localhost' identified by '12345';
drop user if exists 'visitor'@'localhost';

CREATE USER 'visitor'@'localhost' IDENTIFIED BY '12345';

GRANT SELECT, INSERT, DELETE ON finance.users TO 'visitor'@'localhost';
GRANT SELECT, INSERT, DELETE ON finance.accounts TO 'visitor'@'localhost';
GRANT SELECT, INSERT, DELETE ON finance.transactions TO 'visitor'@'localhost';