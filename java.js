import javax.swing.*;
import java.awt.*;
import java.awt.event.*;
import java.io.*;
import java.util.*;

public class DhartiDhanBank extends JFrame {
    // Colors based on your Dharti Dhan Theme
    Color primaryGreen = new Color(27, 94, 32);
    Color soilBrown = new Color(78, 52, 46);
    Color gold = new Color(251, 192, 45);

    // Main Card Layout for switching views
    CardLayout cardLayout = new CardLayout();
    JPanel mainPanel = new JPanel(cardLayout);

    // Database (Local HashMap)
    Map<String, String[]> userDb = new HashMap<>(); 
    String dbFile = "bank_data.txt";

    public DhartiDhanBank() {
        setTitle("Dharti Dhan Urban Bank | Maharashtra System");
        setSize(1000, 700);
        setDefaultCloseOperation(EXIT_ON_CLOSE);
        setLocationRelativeTo(null);

        loadLocalData(); // Load saved users from file

        // 1. GATEWAY VIEW
        JPanel viewGate = createView("GATEWAY");
        JButton btnOfficer = createStyledButton("BANK OFFICER (KYC)", primaryGreen);
        JButton btnHolder = createStyledButton("BANK HOLDER (LOGIN)", soilBrown);
        viewGate.add(btnOfficer);
        viewGate.add(btnHolder);

        // 2. OFFICER LOGIN VIEW
        JPanel viewOffLogin = createView("OFFICER UNLOCK");
        JPasswordField offPin = new JPasswordField(10);
        JButton btnUnlock = createStyledButton("Unlock System", primaryGreen);
        viewOffLogin.add(new JLabel("Enter System PIN:"));
        viewOffLogin.add(offPin);
        viewOffLogin.add(btnUnlock);

        // 3. REGISTRATION VIEW (PHASE I)
        JPanel viewReg = createView("FARMER ENROLLMENT");
        viewReg.setLayout(new GridLayout(8, 2, 10, 10));
        JTextField txtName = new JTextField();
        JTextField txtMob = new JTextField();
        JTextField txtAadhar = new JTextField();
        JComboBox<String> cbDist = new JComboBox<>(new String[]{"Ahmednagar", "Amravati", "Nagpur", "Pune", "Thane"});
        JButton btnSave = createStyledButton("SYNC & CREATE ACCOUNT", primaryGreen);
        
        viewReg.add(new JLabel("Full Name:")); viewReg.add(txtName);
        viewReg.add(new JLabel("Mobile:")); viewReg.add(txtMob);
        viewReg.add(new JLabel("Aadhar (12 Digit):")); viewReg.add(txtAadhar);
        viewReg.add(new JLabel("District:")); viewReg.add(cbDist);
        viewReg.add(new JLabel("")); viewReg.add(btnSave);

        // 4. HOLDER DASHBOARD (PHASE II)
        JPanel viewDashboard = createView("DIGITAL VAULT");
        JLabel lblWelcome = new JLabel("Welcome, Holder");
        lblWelcome.setFont(new Font("Arial", Font.BOLD, 20));
        JTextArea txtPassbook = new JTextArea(10, 30);
        txtPassbook.setEditable(false);
        JButton btnLogout = createStyledButton("LOGOUT", Color.RED);
        viewDashboard.add(lblWelcome);
        viewDashboard.add(new JScrollPane(txtPassbook));
        viewDashboard.add(btnLogout);

        // --- BUTTON LOGIC ---
        btnOfficer.addActionListener(e -> cardLayout.show(mainPanel, "offLogin"));
        btnHolder.addActionListener(e -> {
            String id = JOptionPane.showInputDialog("Enter User ID (Last 6 of Aadhar):");
            if (userDb.containsKey(id)) {
                String[] data = userDb.get(id);
                txtPassbook.setText("--- DHARTI DHAN PASSBOOK ---\n\n" +
                                   "Name: " + data[0] + "\n" +
                                   "A/C No: " + data[4] + "\n" +
                                   "District: " + data[3] + "\n" +
                                   "IFSC: DDUB00412\n" +
                                   "Status: ACTIVE");
                cardLayout.show(mainPanel, "dashboard");
            } else { JOptionPane.showMessageDialog(this, "User Not Found!"); }
        });

        btnUnlock.addActionListener(e -> {
            if (new String(offPin.getPassword()).equals("1234")) cardLayout.show(mainPanel, "reg");
            else JOptionPane.showMessageDialog(this, "Wrong PIN!");
        });

        btnSave.addActionListener(e -> {
            String uid = txtAadhar.getText().substring(Math.max(0, txtAadhar.getText().length() - 6));
            String acc = "1100" + (100000 + new Random().nextInt(900000));
            String[] data = {txtName.getText(), txtMob.getText(), txtAadhar.getText(), cbDist.getSelectedItem().toString(), acc};
            userDb.put(uid, data);
            saveDataToFile();
            JOptionPane.showMessageDialog(this, "Success! \nUser ID: " + uid + "\nAcc: " + acc);
            cardLayout.show(mainPanel, "gate");
        });

        btnLogout.addActionListener(e -> cardLayout.show(mainPanel, "gate"));

        // Add views to CardLayout
        mainPanel.add(viewGate, "gate");
        mainPanel.add(viewOffLogin, "offLogin");
        mainPanel.add(viewReg, "reg");
        mainPanel.add(viewDashboard, "dashboard");

        add(mainPanel);
        setVisible(true);
    }

    private JPanel createView(String title) {
        JPanel panel = new JPanel();
        panel.setBorder(BorderFactory.createTitledBorder(title));
        panel.setBackground(Color.WHITE);
        return panel;
    }

    private JButton createStyledButton(String text, Color bg) {
        JButton btn = new JButton(text);
        btn.setBackground(bg);
        btn.setForeground(Color.WHITE);
        btn.setFocusPainted(false);
        btn.setFont(new Font("Arial", Font.BOLD, 14));
        return btn;
    }

    private void saveDataToFile() {
        try (PrintWriter out = new PrintWriter(new FileWriter(dbFile))) {
            for (String uid : userDb.keySet()) {
                out.println(uid + "," + String.join(",", userDb.get(uid)));
            }
        } catch (IOException e) { e.printStackTrace(); }
    }

    private void loadLocalData() {
        File file = new File(dbFile);
        if (!file.exists()) return;
        try (Scanner sc = new Scanner(file)) {
            while (sc.hasNextLine()) {
                String[] parts = sc.nextLine().split(",");
                if (parts.length > 1) {
                    String[] data = Arrays.copyOfRange(parts, 1, parts.length);
                    userDb.put(parts[0], data);
                }
            }
        } catch (FileNotFoundException e) { }
    }

    public static void main(String[] args) {
        new DhartiDhanBank();
    }
}
