export const verifyAccountTempl = (code) => {
  return `<!DOCTYPE html>
    <html lang="en">
    <head>
      <style>
      body {
      font-family: Arial, sans-serif;
      background-color: #f4f4f9;
      display: flex;
      justify-content: center;
      align-items: center;
      height: 100vh;
      margin: 0;
    }
    
    .otp-box {
      background-color: #ffffff;
      border-radius: 10px;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
      padding: 2rem;
      text-align: center;
      max-width: 300px;
      width: 100%;
    }
    
    .title {
      color: #333333;
      font-size: 24px;
      margin-bottom: 1.5rem;
    }
    
    .otp-text {
      color: #666666;
      font-size: 18px;
      margin: 0;
    }
    
    .otp {
      font-weight: bold;
      color: #007bff;
      font-size: 20px;
    }
      </style>
    </head>
    <body>
      <div class="otp-box">
        <h2 class="title">OTP Verification</h2>
        <p class="otp-text">Your OTP is: <span class="otp">${code}</span></p>
      </div>
    </body>
    </html>`;
};

export const ViewUsers = (lists) => {
  return `
  <!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Styled List Example</title>
    <style>
        /* General body styling */
        body {
            font-family: Arial, sans-serif;
            background-color: #f4f4f4;
            color: #333;
            padding: 20px;
        }

        /* Styling for the unordered list */
        ul {
            list-style-type: none; /* Remove default bullets */
            padding: 0;
        }

        /* Styling for each list item */
        li {
            background-color: #fff;
            margin: 10px 0;
            padding: 15px;
            border-radius: 5px;
            box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
            transition: background-color 0.3s ease;
        }

        /* Hover effect for list items */
        li:hover {
            background-color: #f9f9f9;
        }

        /* Styling for the list item text */
        li span {
            font-weight: bold;
            color: #007BFF;
        }

        /* Optional: Add a custom bullet using a pseudo-element */
        li::before {
            content: "•";
            color: #007BFF;
            font-weight: bold;
            display: inline-block;
            width: 1em;
            margin-left: -1em;
        }
    </style>
</head>
<body>

    <h1>Your Profile have been visted by</h1>

    <ul>
        ${lists}
    </ul>

</body>
</html>`;
};
