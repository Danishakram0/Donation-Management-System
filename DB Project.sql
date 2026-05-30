-- =========================
-- DONOR
-- =========================
CREATE TABLE Donor (
    Donor_Id INT PRIMARY KEY,
    Name VARCHAR(50),
    Email VARCHAR(50),
    Phone_no VARCHAR(15),
    Address VARCHAR(100)
);
GO

INSERT INTO Donor VALUES 
(1,'Ali','ali@gmail.com','03001234567','Lahore'),
(2,'Sara','sara@gmail.com','03011234567','Karachi'),
(3,'Hassan','hassan@gmail.com','03021234567','Islamabad'),
(4,'Ayesha','ayesha@gmail.com','03031234567','Faisalabad'),
(5,'Usman','usman@gmail.com','03041234567','Multan'),
(6,'Zainab','zainab@gmail.com','03051234567','Peshawar');
GO

SELECT * FROM Donor;
GO

-- =========================
-- ORGANIZATION
-- =========================
CREATE TABLE Organization (
    Organ_Id INT PRIMARY KEY,
    Name VARCHAR(50),
    Email VARCHAR(50),
    Registration_no VARCHAR(50)
);
GO

INSERT INTO Organization VALUES
(1,'Helping Hands','hh@gmail.com','REG101'),
(2,'Care Org','care@gmail.com','REG102'),
(3,'Hope Aid','hope@gmail.com','REG103'),
(4,'Relief PK','relief@gmail.com','REG104'),
(5,'Bright Future','future@gmail.com','REG105'),
(6,'Human Support','human@gmail.com','REG106');
GO

SELECT * FROM Organization;
GO

-- =========================
-- ADMIN
-- =========================
CREATE TABLE Admin (
    Admin_Id INT PRIMARY KEY,
    Name VARCHAR(50),
    Email VARCHAR(50),
    Phone_no VARCHAR(15)
);
GO

INSERT INTO Admin VALUES
(1,'Ali Admin','aliadmin@gmail.com','03110000001'),
(2,'Sara Admin','saraadmin@gmail.com','03110000002'),
(3,'Hassan Admin','hassanadmin@gmail.com','03110000003'),
(4,'Ayesha Admin','ayeshaadmin@gmail.com','03110000004'),
(5,'Usman Admin','usmanadmin@gmail.com','03110000005'),
(6,'Zainab Admin','zainabadmin@gmail.com','03110000006');
GO

SELECT * FROM Admin;
GO

-- =========================
-- CAMPAIGN
-- =========================
CREATE TABLE Campaign (
    Campaign_Id INT PRIMARY KEY,
    Organ_Id INT,
    Title VARCHAR(100),
    collected_amount DECIMAL(10,2),
    start_date DATE,
    end_date DATE,
    FOREIGN KEY (Organ_Id) REFERENCES Organization(Organ_Id)
);
GO

INSERT INTO Campaign VALUES
(1,1,'Flood Relief',50000,'2026-01-01','2026-03-01'),
(2,2,'Education Support',30000,'2026-01-05','2026-04-01'),
(3,3,'Health Care Drive',40000,'2026-02-01','2026-05-01'),
(4,4,'Food Distribution',25000,'2026-02-10','2026-03-30'),
(5,5,'Tree Plantation',15000,'2026-03-01','2026-06-01'),
(6,6,'Orphan Support',20000,'2026-03-05','2026-07-01');
GO

SELECT * FROM Campaign;
GO

-- =========================
-- DONATION
-- =========================
CREATE TABLE Donation (
    Donation_Id INT PRIMARY KEY,
    Donor_Id INT,
    Campaign_Id INT,
    Amount DECIMAL(10,2),
    Date DATE,
    Payment_date DATE,
    FOREIGN KEY (Donor_Id) REFERENCES Donor(Donor_Id),
    FOREIGN KEY (Campaign_Id) REFERENCES Campaign(Campaign_Id)
);
GO

INSERT INTO Donation VALUES
(1,1,1,5000,'2026-01-10','2026-01-10'),
(2,2,2,3000,'2026-01-12','2026-01-12'),
(3,3,3,7000,'2026-02-05','2026-02-05'),
(4,4,4,2000,'2026-02-15','2026-02-15'),
(5,5,5,1000,'2026-03-02','2026-03-02'),
(6,6,1,4000,'2026-03-05','2026-03-05');
GO

SELECT * FROM Donation;
GO

-- =========================
-- PAYMENT
-- =========================
CREATE TABLE Payment (
    Pay_Id INT PRIMARY KEY,
    Type VARCHAR(20),
    Status VARCHAR(20),
    Time TIME
);
GO

INSERT INTO Payment VALUES
(1,'Card','Completed','10:30:00'),
(2,'Cash','Completed','11:00:00'),
(3,'Online','Pending','12:15:00'),
(4,'Card','Completed','01:20:00'),
(5,'Bank','Completed','02:45:00'),
(6,'Online','Completed','03:10:00');
GO

SELECT * FROM Payment;
GO

-- =========================
-- TRANSACTION
-- =========================
CREATE TABLE [Transaction] (
    Trans_Id INT PRIMARY KEY,
    Donation_Id INT,
    Pay_Id INT,
    Status VARCHAR(20),
    Timestamp DATETIME,
    FOREIGN KEY (Donation_Id) REFERENCES Donation(Donation_Id),
    FOREIGN KEY (Pay_Id) REFERENCES Payment(Pay_Id)
);
GO

INSERT INTO [Transaction] VALUES
(1,1,1,'Success',GETDATE()),
(2,2,2,'Success',GETDATE()),
(3,3,3,'Pending',GETDATE()),
(4,4,4,'Success',GETDATE()),
(5,5,5,'Success',GETDATE()),
(6,6,6,'Success',GETDATE());
GO

SELECT * FROM [Transaction];
GO

-- =========================
-- FEEDBACK
-- =========================
CREATE TABLE Feedback (
    Feedback_Id INT PRIMARY KEY,
    Donor_Id INT,
    Campaign_Id INT,
    Messages VARCHAR(200),
    Rating INT,
    FOREIGN KEY (Donor_Id) REFERENCES Donor(Donor_Id),
    FOREIGN KEY (Campaign_Id) REFERENCES Campaign(Campaign_Id)
);
GO

INSERT INTO Feedback VALUES
(1,1,1,'Great work',5),
(2,2,2,'Very helpful',4),
(3,3,3,'Good effort',5),
(4,4,4,'Satisfied',4),
(5,5,5,'Excellent service',5),
(6,6,1,'Well managed campaign',5);
GO

SELECT * FROM Feedback;
GO

-- =========================
-- NOTIFICATION
-- =========================
CREATE TABLE Notification (
    Not_Id INT PRIMARY KEY,
    Donor_Id INT,
    Message VARCHAR(200),
    Date DATE,
    Time TIME,
    FOREIGN KEY (Donor_Id) REFERENCES Donor(Donor_Id)
);
GO

INSERT INTO Notification VALUES
(1,1,'Campaign started','2026-01-01','09:00:00'),
(2,2,'New donation received','2026-01-12','10:00:00'),
(3,3,'Update available','2026-02-01','11:00:00'),
(4,4,'Thank you for donation','2026-02-15','12:00:00'),
(5,5,'Campaign ending soon','2026-03-01','13:00:00'),
(6,6,'New campaign launched','2026-03-05','14:00:00');
GO

SELECT * FROM Notification;
GO

-- =========================
-- BENEFICIARY
-- =========================
CREATE TABLE Beneficiary (
    Benef_Id INT PRIMARY KEY,
    Campaign_Id INT,
    Name VARCHAR(50),
    Need_description VARCHAR(200),
    FOREIGN KEY (Campaign_Id) REFERENCES Campaign(Campaign_Id)
);
GO

INSERT INTO Beneficiary VALUES
(1,1,'Flood Victims','Need shelter and food'),
(2,2,'Students','Need educational support'),
(3,3,'Patients','Need medical treatment'),
(4,4,'Poor Families','Need food supplies'),
(5,5,'Environment','Need tree plantation support'),
(6,1,'Orphans','Need care and basic facilities');
GO

SELECT * FROM Beneficiary;
GO

-- =========================
-- REPORT
-- =========================
CREATE TABLE Report (
    Report_Id INT PRIMARY KEY,
    Campaign_Id INT,
    Total_amount DECIMAL(10,2),
    Expenses DECIMAL(10,2),
    FOREIGN KEY (Campaign_Id) REFERENCES Campaign(Campaign_Id)
);
GO

INSERT INTO Report VALUES
(1,1,50000,20000),
(2,2,30000,12000),
(3,3,40000,15000),
(4,4,25000,8000),
(5,5,15000,5000),
(6,1,60000,25000);
GO

SELECT * FROM Report;
GO

-- =========================
-- CAMPAIGN UPDATE
-- =========================
CREATE TABLE Campaign_Update (
    Update_Id INT PRIMARY KEY,
    Campaign_Id INT,
    Update_text VARCHAR(200),
    Update_date DATE,
    FOREIGN KEY (Campaign_Id) REFERENCES Campaign(Campaign_Id)
);
GO

INSERT INTO Campaign_Update VALUES
(1,1,'Flood relief started','2026-01-02'),
(2,2,'Funds collection ongoing','2026-01-10'),
(3,3,'Medical camp active','2026-02-05'),
(4,4,'Food distribution completed','2026-02-20'),
(5,5,'Tree plantation drive started','2026-03-10'),
(6,1,'More donations received','2026-03-15');
GO

SELECT * FROM Campaign_Update;






-- =========================
-- COUNT (TOTAL DONORS)
-- =========================
SELECT COUNT(*) AS Total_Donors
FROM Donor;
GO


-- =========================
-- COUNT (TOTAL DONATIONS)
-- =========================
SELECT COUNT(*) AS Total_Donations
FROM Donation;
GO


-- =========================
-- SUM (TOTAL DONATION AMOUNT)
-- =========================
SELECT SUM(Amount) AS Total_Donation_Amount
FROM Donation;
GO


-- =========================
-- AVG (AVERAGE DONATION)
-- =========================
SELECT AVG(Amount) AS Average_Donation
FROM Donation;
GO


-- =========================
-- MAX (HIGHEST DONATION)
-- =========================
SELECT MAX(Amount) AS Highest_Donation
FROM Donation;
GO


-- =========================
-- MIN (LOWEST DONATION)
-- =========================
SELECT MIN(Amount) AS Lowest_Donation
FROM Donation;
GO


-- =========================
-- SUM + GROUP BY (IMPORTANT)
-- TOTAL DONATION PER CAMPAIGN
-- =========================
SELECT Campaign_Id, SUM(Amount) AS Total_Amount
FROM Donation
GROUP BY Campaign_Id;
GO


-- =========================
-- SUM + GROUP BY
-- TOTAL DONATION PER DONOR
-- =========================
SELECT Donor_Id, SUM(Amount) AS Total_Amount
FROM Donation
GROUP BY Donor_Id;
GO


-- =========================
-- AVG + GROUP BY
-- AVERAGE DONATION PER DONOR
-- =========================
SELECT Donor_Id, AVG(Amount) AS Avg_Donation
FROM Donation
GROUP BY Donor_Id;
GO


-- =========================
-- COUNT + GROUP BY
-- NUMBER OF DONATIONS PER CAMPAIGN
-- =========================
SELECT Campaign_Id, COUNT(*) AS Total_Donations
FROM Donation
GROUP BY Campaign_Id;
GO


-- =========================
-- CONDITIONAL AGGREGATE
-- DONATIONS > 3000
-- =========================
SELECT COUNT(*) AS Donations_Above_3000
FROM Donation
WHERE Amount > 3000;
GO


--- user defined functions
--- Total donation of a donor

CREATE FUNCTION fn_TotalDonation (@DonorId INT)
RETURNS DECIMAL(10,2)
AS
BEGIN
    DECLARE @Total DECIMAL(10,2);

    SELECT @Total = SUM(Amount)
    FROM Donation
    WHERE Donor_Id = @DonorId;

    RETURN ISNULL(@Total, 0);
END;
GO
SELECT dbo.fn_TotalDonation(1) AS Total_Donation;
GO

--- Average Donation)


CREATE FUNCTION fn_AvgDonation (@DonorId INT)
RETURNS DECIMAL(10,2)
AS
BEGIN
    DECLARE @Avg DECIMAL(10,2);

    SELECT @Avg = AVG(Amount)
    FROM Donation
    WHERE Donor_Id = @DonorId;

    RETURN ISNULL(@Avg, 0);
END;
GO
SELECT dbo.fn_AvgDonation(1) AS Avg_Donation;
GO

--- details

CREATE FUNCTION fn_DonationDetails (@DonorId INT)
RETURNS TABLE
AS
RETURN
(
    SELECT d.Name, dn.Amount, c.Title
    FROM Donor d
    JOIN Donation dn ON d.Donor_Id = dn.Donor_Id
    JOIN Campaign c ON dn.Campaign_Id = c.Campaign_Id
    WHERE d.Donor_Id = @DonorId
);
GO
SELECT * FROM fn_DonationDetails(1);
GO
GO


---- total donation per Campaign
CREATE FUNCTION fn_CampaignTotal (@CampaignId INT)
RETURNS DECIMAL(10,2)
AS
BEGIN
    DECLARE @Total DECIMAL(10,2);

    SELECT @Total = SUM(Amount)
    FROM Donation
    WHERE Campaign_Id = @CampaignId;

    RETURN ISNULL(@Total, 0);
END;
GO
SELECT dbo.fn_CampaignTotal(1) AS Campaign_Total;
GO







-- =========================
-- GROUP BY
-- TOTAL DONATION PER CAMPAIGN
-- =========================
SELECT Campaign_Id, SUM(Amount) AS Total_Amount
FROM Donation
GROUP BY Campaign_Id;
GO


-- =========================
-- GROUP BY
-- TOTAL DONATION PER DONOR
-- =========================
SELECT Donor_Id, SUM(Amount) AS Total_Amount
FROM Donation
GROUP BY Donor_Id;
GO


-- =========================
-- GROUP BY + COUNT
-- NUMBER OF DONATIONS PER CAMPAIGN
-- =========================
SELECT Campaign_Id, COUNT(*) AS Total_Donations
FROM Donation
GROUP BY Campaign_Id;
GO


-- =========================
-- GROUP BY + AVG
-- AVERAGE DONATION PER DONOR
-- =========================
SELECT Donor_Id, AVG(Amount) AS Avg_Donation
FROM Donation
GROUP BY Donor_Id;
GO


-- =========================
-- GROUP BY + HAVING (IMPORTANT 🔥)
-- CAMPAIGNS WITH TOTAL DONATION > 5000
-- =========================
SELECT Campaign_Id, SUM(Amount) AS Total_Amount
FROM Donation
GROUP BY Campaign_Id
HAVING SUM(Amount) > 5000;
GO


-- =========================
-- ORDER BY
-- DONATION HIGHEST TO LOWEST
-- =========================
SELECT * FROM Donation
ORDER BY Amount DESC;
GO


-- =========================
-- ORDER BY
-- DONATION LOWEST TO HIGHEST
-- =========================
SELECT * FROM Donation
ORDER BY Amount ASC;
GO


-- =========================
-- ORDER BY
-- DONORS A-Z
-- =========================
SELECT * FROM Donor
ORDER BY Name ASC;
GO


-- =========================
-- ORDER BY
-- DONORS Z-A
-- =========================
SELECT * FROM Donor
ORDER BY Name DESC;
GO


-- =========================
-- GROUP BY + ORDER BY (COMBINED 🔥)
-- SORT CAMPAIGNS BY TOTAL DONATION
-- =========================
SELECT Campaign_Id, SUM(Amount) AS Total_Amount
FROM Donation
GROUP BY Campaign_Id
ORDER BY Total_Amount DESC;
GO


-- =========================
-- GROUP BY + ORDER BY
-- SORT DONORS BY TOTAL DONATION
-- =========================
SELECT Donor_Id, SUM(Amount) AS Total_Amount
FROM Donation
GROUP BY Donor_Id
ORDER BY Total_Amount DESC;
GO



--- joins
-- =========================
-- INNER JOIN
-- DONOR + DONATION
-- =========================
SELECT d.Name, dn.Amount
FROM Donor d
INNER JOIN Donation dn
ON d.Donor_Id = dn.Donor_Id;
GO


-- =========================
-- INNER JOIN (3 TABLES)
-- DONOR + CAMPAIGN + DONATION
-- =========================
SELECT d.Name, c.Title, dn.Amount
FROM Donor d
JOIN Donation dn ON d.Donor_Id = dn.Donor_Id
JOIN Campaign c ON dn.Campaign_Id = c.Campaign_Id;
GO


-- =========================
-- LEFT JOIN
-- ALL DONORS (EVEN WITHOUT DONATION)
-- =========================
SELECT d.Name, dn.Amount
FROM Donor d
LEFT JOIN Donation dn
ON d.Donor_Id = dn.Donor_Id;
GO


-- =========================
-- RIGHT JOIN
-- ALL DONATIONS
-- =========================
SELECT d.Name, dn.Amount
FROM Donor d
RIGHT JOIN Donation dn
ON d.Donor_Id = dn.Donor_Id;
GO


-- =========================
-- FULL JOIN
-- =========================
SELECT d.Name, dn.Amount
FROM Donor d
FULL OUTER JOIN Donation dn
ON d.Donor_Id = dn.Donor_Id;
GO




--- stored procedures
-- =========================
-- PROCEDURE 1: DONATION BY DONOR
-- =========================
CREATE PROCEDURE GetDonationsByDonor
@DonorId INT
AS
BEGIN
    SELECT * FROM Donation
    WHERE Donor_Id = @DonorId;
END;
GO

EXEC GetDonationsByDonor 1;
GO


-- =========================
-- PROCEDURE 2: CAMPAIGN DETAILS
-- =========================
CREATE PROCEDURE GetCampaignDetails
@CampaignId INT
AS
BEGIN
    SELECT * FROM Campaign
    WHERE Campaign_Id = @CampaignId;
END;
GO

EXEC GetCampaignDetails 1;
GO


-- =========================
-- PROCEDURE 3: TOTAL DONATION
-- =========================
CREATE PROCEDURE GetTotalDonation
AS
BEGIN
    SELECT SUM(Amount) AS Total_Donation
    FROM Donation;
END;
GO

EXEC GetTotalDonation;
GO



--- views
-- =========================
-- VIEW 1: DONATION DETAILS
-- =========================
CREATE VIEW DonationDetailsView AS
SELECT d.Name, c.Title, dn.Amount
FROM Donor d
JOIN Donation dn ON d.Donor_Id = dn.Donor_Id
JOIN Campaign c ON dn.Campaign_Id = c.Campaign_Id;
GO

SELECT * FROM DonationDetailsView;
GO


-- =========================
-- VIEW 2: CAMPAIGN REPORT
-- =========================
CREATE VIEW CampaignReportView AS
SELECT Campaign_Id, SUM(Amount) AS Total_Donation
FROM Donation
GROUP BY Campaign_Id;
GO

SELECT * FROM CampaignReportView;
GO


-- =========================
-- VIEW 3: HIGH DONATIONS
-- =========================
CREATE VIEW HighDonationView AS
SELECT * FROM Donation
WHERE Amount > 3000;
GO

SELECT * FROM HighDonationView;
GO

--- insert trigger

CREATE TRIGGER trg_InsertDonation
ON Donation
AFTER INSERT
AS
BEGIN
    PRINT 'New Donation Added Successfully';
END;
GO

--- update triigerr
CREATE TRIGGER trg_UpdateDonation
ON Donation
AFTER UPDATE
AS
BEGIN
    PRINT 'Donation Record Updated';
END;
GO

--- delete TRIGGERCREATE TRIGGER trg_DeleteDonation
CREATE TRIGGER trg_AdjustCampaignOnInsert
ON Donation
AFTER INSERT
AS
BEGIN
    UPDATE Campaign
    SET collected_amount = collected_amount + i.Amount
    FROM Campaign c
    JOIN inserted i ON c.Campaign_Id = i.Campaign_Id;
END;
GO

--- delete adjust TRIGGER
CREATE TRIGGER trg_AdjustCampaignOnDelete
ON Donation
AFTER DELETE
AS
BEGIN
    UPDATE Campaign
    SET collected_amount = collected_amount - d.Amount
    FROM Campaign c
    JOIN deleted d ON c.Campaign_Id = d.Campaign_Id;
END;
GO

-- log TRIGGER
IF OBJECT_ID('trg_LogDonation', 'TR') IS NOT NULL
    DROP TRIGGER trg_LogDonation;
GO

IF OBJECT_ID('Donation_Log', 'U') IS NOT NULL
    DROP TABLE Donation_Log;
GO

CREATE TABLE Donation_Log (
    Log_Id INT,
    Message VARCHAR(100),
    Log_Time DATETIME
);
GO

CREATE TRIGGER trg_LogDonation
ON Donation
AFTER INSERT
AS
BEGIN
    INSERT INTO Donation_Log (Log_Id, Message, Log_Time)
    SELECT 
        ISNULL((SELECT MAX(Log_Id) FROM Donation_Log), 0) + 
        ROW_NUMBER() OVER (ORDER BY (SELECT NULL)),
        'New Donation Inserted',
        GETDATE()
    FROM inserted;
END;
GO

SELECT * FROM Donation_Log;
GO