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
  (null, 1, 'Checkings', 'checkings', 0, 'USD', null);


CREATE TABLE transactions
(
    id INTEGER UNSIGNED AUTO_INCREMENT PRIMARY KEY, 
    account_id INTEGER UNSIGNED NOT NULL,
    transaction_type VARCHAR(50) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    description VARCHAR(150),
    payee VARCHAR(150),
    transaction_date DATE NOT NULL,
    check_number VARCHAR(50),
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE
);
INSERT INTO transactions VALUES ( 1, 1,'Income', 66.00, 'Salary', 'Employer', '2026-09-16', NULL, NULL);

ALTER TABLE transactions
ADD COLUMN category VARCHAR(100) DEFAULT 'Other';

CREATE TABLE budgets (
    id INTEGER UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INTEGER UNSIGNED NOT NULL,
    category VARCHAR(100) NOT NULL,
    budget_limit DECIMAL(12,2) NOT NULL,
    budget_month INTEGER NOT NULL,
    budget_year INTEGER NOT NULL,
    created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    UNIQUE (user_id, category, budget_month, budget_year)
);

--- grant select on finance.users to 'visitor'@'localhost' identified by '12345';
DROP USER IF EXISTS 'visitor'@'%';

CREATE USER 'visitor'@'%' IDENTIFIED BY '12345';

GRANT SELECT, INSERT, UPDATE, DELETE ON finance.users TO 'visitor'@'%';
GRANT SELECT, INSERT, DELETE ON finance.accounts TO 'visitor'@'%';
GRANT SELECT, INSERT, DELETE ON finance.transactions TO 'visitor'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON finance.budgets TO 'visitor'@'%';

