const bool CALIBRATION = true;
const int LEFT_BLACK = 800, LEFT_WHITE = 200;
const int RIGHT_BLACK = 800, RIGHT_WHITE = 200;
const int STANDBY = 4;

struct Motor {
  int pwm, in1, in2;
};
const Motor leftMotor = {5, 7, 8};
const Motor rightMotor = {6, 9, 10};

void setSpeed(Motor motor, int speed) {
  digitalWrite(motor.in1, HIGH);
  digitalWrite(motor.in2, LOW);
  analogWrite(motor.pwm, speed);
}

bool seesLine(int reading, int black, int white) {
  int midpoint = (black + white) / 2;
  return black > white ? reading > midpoint : reading < midpoint;
}

void setup() {
  Serial.begin(115200);
  pinMode(STANDBY, OUTPUT);
  digitalWrite(STANDBY, LOW);
  pinMode(leftMotor.pwm, OUTPUT);
  pinMode(leftMotor.in1, OUTPUT);
  pinMode(leftMotor.in2, OUTPUT);
  pinMode(rightMotor.pwm, OUTPUT);
  pinMode(rightMotor.in1, OUTPUT);
  pinMode(rightMotor.in2, OUTPUT);
  if (!CALIBRATION) digitalWrite(STANDBY, HIGH);
}

void loop() {
  int left = analogRead(A0);
  int right = analogRead(A1);
  if (CALIBRATION) {
    Serial.print(left);
    Serial.print('\t');
    Serial.println(right);
    delay(100);
    return;
  }

  bool leftOnLine = seesLine(left, LEFT_BLACK, LEFT_WHITE);
  bool rightOnLine = seesLine(right, RIGHT_BLACK, RIGHT_WHITE);
  // Place the sensors close enough that both can see the line when centered.
  if (leftOnLine && rightOnLine) {
    setSpeed(leftMotor, 105);
    setSpeed(rightMotor, 105);
  } else if (leftOnLine) {
    setSpeed(leftMotor, 55);
    setSpeed(rightMotor, 110);
  } else if (rightOnLine) {
    setSpeed(leftMotor, 110);
    setSpeed(rightMotor, 55);
  } else {
    setSpeed(leftMotor, 0);
    setSpeed(rightMotor, 0);
  }
  delay(12);
}
